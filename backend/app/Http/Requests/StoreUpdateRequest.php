<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'student_id' => 'required|exists:students,id',
            'type' => 'required|in:grade,assignment,behavior,announcement',
            'title' => 'required|string|max:255',
            'description' => 'required|string',
            'grade_value' => 'nullable|numeric|min:0|max:100',
            'attachment' => 'nullable|file|max:5120|mimes:pdf,doc,docx,jpg,jpeg,png',
            'is_visible_to_parent' => 'boolean',
        ];
    }
}
