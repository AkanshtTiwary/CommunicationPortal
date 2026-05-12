<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Meeting;
use App\Models\Message;
use App\Models\Student;
use App\Models\Update;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Role-aware dashboard data.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return match ($user->role) {
            'admin' => $this->adminDashboard(),
            'teacher' => $this->teacherDashboard($user),
            'parent' => $this->parentDashboard($user),
            default => response()->json(['message' => 'Unknown role'], 400),
        };
    }

    private function adminDashboard(): JsonResponse
    {
        $stats = [
            'total_teachers' => User::where('role', 'teacher')->where('is_active', true)->count(),
            'total_parents' => User::where('role', 'parent')->where('is_active', true)->count(),
            'total_students' => Student::count(),
            'total_updates' => Update::count(),
            'total_messages' => Message::count(),
            'total_meetings' => Meeting::count(),
        ];

        $recentUpdates = Update::with(['teacher:id,name', 'student:id,name'])
            ->latest()
            ->take(10)
            ->get();

        return response()->json([
            'stats' => $stats,
            'recent_updates' => $recentUpdates,
        ]);
    }

    private function teacherDashboard(User $user): JsonResponse
    {
        $students = $user->students()->get()->map(function ($student) {
            return [
                'id' => $student->id,
                'name' => $student->name,
                'grade_level' => $student->grade_level,
                'class_section' => $student->class_section,
                'subject' => $student->pivot->subject,
            ];
        });

        $stats = [
            'total_students' => $students->count(),
            'total_updates' => $user->postedUpdates()->count(),
            'pending_meetings' => $user->teacherMeetings()->where('status', 'pending')->count()
                + $user->teacherMeetings()->where('status', 'confirmed')->count(),
            'unread_messages' => $user->receivedMessages()->where('is_read', false)->count(),
        ];

        $recentUpdates = $user->postedUpdates()
            ->with(['student:id,name'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'stats' => $stats,
            'students' => $students,
            'recent_updates' => $recentUpdates,
        ]);
    }

    private function parentDashboard(User $user): JsonResponse
    {
        $children = $user->children()->get()->map(function ($child) {
            return [
                'id' => $child->id,
                'name' => $child->name,
                'grade_level' => $child->grade_level,
                'class_section' => $child->class_section,
            ];
        });

        $childIds = $children->pluck('id');

        $stats = [
            'total_children' => $children->count(),
            'total_updates' => Update::whereIn('student_id', $childIds)
                ->where('is_visible_to_parent', true)->count(),
            'pending_meetings' => $user->parentMeetings()->where('status', 'pending')->count()
                + $user->parentMeetings()->where('status', 'confirmed')->count(),
            'unread_messages' => $user->receivedMessages()->where('is_read', false)->count(),
        ];

        $recentUpdates = Update::whereIn('student_id', $childIds)
            ->where('is_visible_to_parent', true)
            ->with(['teacher:id,name', 'student:id,name'])
            ->latest()
            ->take(5)
            ->get();

        return response()->json([
            'stats' => $stats,
            'children' => $children,
            'recent_updates' => $recentUpdates,
        ]);
    }
}
