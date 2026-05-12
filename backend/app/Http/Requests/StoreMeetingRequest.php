<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMeetingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'parent_id' => 'required|exists:users,id',
            'student_id' => 'required|exists:students,id',
            'title' => 'required|string|max:255',
            'proposed_times' => 'required|array|min:1',
            'proposed_times.*' => 'required|date',
            'location' => 'required|in:in_person,video_call,phone',
            'meeting_link' => 'nullable|url|max:500',
            'notes' => 'nullable|string|max:1000',
        ];
    }
}
