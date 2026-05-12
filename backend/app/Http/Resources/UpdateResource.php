<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UpdateResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'teacher_id' => $this->teacher_id,
            'student_id' => $this->student_id,
            'type' => $this->type,
            'title' => $this->title,
            'description' => $this->description,
            'grade_value' => $this->grade_value,
            'attachment_url' => $this->attachment_path
                ? url('storage/' . $this->attachment_path)
                : null,
            'is_visible_to_parent' => $this->is_visible_to_parent,
            'teacher' => $this->whenLoaded('teacher', fn() => [
                'id' => $this->teacher->id,
                'name' => $this->teacher->name,
            ]),
            'student' => $this->whenLoaded('student', fn() => [
                'id' => $this->student->id,
                'name' => $this->student->name,
                'grade_level' => $this->student->grade_level,
            ]),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
