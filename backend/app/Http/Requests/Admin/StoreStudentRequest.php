<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class StoreStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'dob' => 'nullable|date',
            'grade_level' => 'required|string|max:20',
            'class_section' => 'nullable|string|max:50',
        ];
    }
}
