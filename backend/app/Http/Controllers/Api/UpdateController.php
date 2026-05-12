<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreUpdateRequest;
use App\Http\Resources\UpdateResource;
use App\Models\Update;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UpdateController extends Controller
{
    /**
     * List updates. Teachers see their own; parents see their children's visible updates.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Update::with(['teacher:id,name', 'student:id,name,grade_level']);

        if ($user->isTeacher()) {
            $query->where('teacher_id', $user->id);
        } elseif ($user->isParent()) {
            $childIds = $user->children()->pluck('students.id');
            $query->whereIn('student_id', $childIds)->where('is_visible_to_parent', true);
        }

        if ($request->filled('type')) {
            $query->where('type', $request->type);
        }
        if ($request->filled('student_id')) {
            $query->where('student_id', $request->student_id);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }
        if ($request->filled('grade_value_min')) {
            $query->where('grade_value', '>=', $request->grade_value_min);
        }
        if ($request->filled('grade_value_max')) {
            $query->where('grade_value', '<=', $request->grade_value_max);
        }

        $paginated = $query->latest()->paginate(15);

        return response()->json([
            'updates' => UpdateResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * Create a new update (teacher only).
     */
    public function store(StoreUpdateRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['teacher_id'] = $request->user()->id;

        // Handle file upload
        if ($request->hasFile('attachment')) {
            $data['attachment_path'] = $request->file('attachment')->store('attachments', 'public');
        }

        $update = Update::create($data);

        return response()->json([
            'update' => new UpdateResource($update->load(['teacher', 'student'])),
            'message' => 'Update posted successfully.',
        ], 201);
    }

    /**
     * Delete an update (teacher who owns it).
     */
    public function destroy(Update $update, Request $request): JsonResponse
    {
        if ($update->teacher_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $update->delete();

        return response()->json(['message' => 'Update deleted successfully.']);
    }
}
