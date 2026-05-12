<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreStudentRequest;
use App\Http\Resources\StudentResource;
use App\Models\Student;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StudentController extends Controller
{
    /**
     * List students with search and pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Student::with(['parents:id,name,email', 'teachers:id,name,email']);

        if ($request->filled('search')) {
            $query->where('name', 'like', "%{$request->search}%");
        }

        $paginated = $query->latest()->paginate($request->input('per_page', 15));

        return response()->json([
            'students' => StudentResource::collection($paginated->items()),
            'meta' => [
                'current_page' => $paginated->currentPage(),
                'last_page' => $paginated->lastPage(),
                'per_page' => $paginated->perPage(),
                'total' => $paginated->total(),
            ],
        ]);
    }

    /**
     * Create a new student.
     */
    public function store(StoreStudentRequest $request): JsonResponse
    {
        $student = Student::create($request->validated());

        return response()->json([
            'student' => new StudentResource($student->load(['parents', 'teachers'])),
            'message' => 'Student created successfully.',
        ], 201);
    }

    /**
     * Assign a parent to a student.
     */
    public function assignParent(Request $request, Student $student): JsonResponse
    {
        $request->validate([
            'parent_id' => 'required|exists:users,id',
            'relationship' => 'required|in:mother,father,guardian',
        ]);

        $student->parents()->syncWithoutDetaching([
            $request->parent_id => ['relationship' => $request->relationship],
        ]);

        return response()->json([
            'message' => 'Parent assigned successfully.',
            'student' => new StudentResource($student->load(['parents', 'teachers'])),
        ]);
    }

    /**
     * Assign a teacher to a student.
     */
    public function assignTeacher(Request $request, Student $student): JsonResponse
    {
        $request->validate([
            'teacher_id' => 'required|exists:users,id',
            'subject' => 'required|string|max:100',
        ]);

        $student->teachers()->syncWithoutDetaching([
            $request->teacher_id => ['subject' => $request->subject],
        ]);

        return response()->json([
            'message' => 'Teacher assigned successfully.',
            'student' => new StudentResource($student->load(['parents', 'teachers'])),
        ]);
    }
}
