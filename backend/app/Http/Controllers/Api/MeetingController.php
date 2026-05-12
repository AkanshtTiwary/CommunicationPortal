<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMeetingRequest;
use App\Models\Meeting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MeetingController extends Controller
{
    /**
     * List meetings for the current user with optional status filter.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Meeting::with(['teacher:id,name', 'parent:id,name', 'student:id,name']);

        if ($user->isTeacher()) {
            $query->where('teacher_id', $user->id);
        } elseif ($user->isParent()) {
            $query->where('parent_id', $user->id);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $meetings = $query->latest()->get();

        return response()->json(['meetings' => $meetings]);
    }

    /**
     * Schedule a new meeting (teacher only).
     */
    public function store(StoreMeetingRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['teacher_id'] = $request->user()->id;
        $data['status'] = 'pending';

        $meeting = Meeting::create($data);

        return response()->json([
            'meeting' => $meeting->load(['teacher', 'parent', 'student']),
            'message' => 'Meeting scheduled successfully.',
        ], 201);
    }

    /**
     * Parent confirms a meeting by selecting a proposed time.
     */
    public function confirm(Request $request, Meeting $meeting): JsonResponse
    {
        $request->validate(['confirmed_time' => 'required|date']);

        if ($meeting->parent_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $meeting->update([
            'confirmed_time' => $request->confirmed_time,
            'status' => 'confirmed',
        ]);

        return response()->json([
            'meeting' => $meeting->fresh()->load(['teacher', 'parent', 'student']),
            'message' => 'Meeting confirmed.',
        ]);
    }

    /**
     * Teacher marks meeting as completed.
     */
    public function complete(Request $request, Meeting $meeting): JsonResponse
    {
        if ($meeting->teacher_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $meeting->update([
            'status' => 'completed',
            'notes' => $request->input('notes', $meeting->notes),
        ]);

        return response()->json([
            'meeting' => $meeting->fresh()->load(['teacher', 'parent', 'student']),
            'message' => 'Meeting completed.',
        ]);
    }

    /**
     * Cancel a meeting (teacher) or decline (parent).
     */
    public function cancel(Request $request, Meeting $meeting): JsonResponse
    {
        $user = $request->user();

        if ($meeting->teacher_id !== $user->id && $meeting->parent_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $meeting->update(['status' => 'cancelled']);

        return response()->json([
            'meeting' => $meeting->fresh()->load(['teacher', 'parent', 'student']),
            'message' => 'Meeting cancelled.',
        ]);
    }

    /**
     * Parent declines a meeting (alias for cancel).
     */
    public function decline(Request $request, Meeting $meeting): JsonResponse
    {
        return $this->cancel($request, $meeting);
    }
}
