<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'receiver_id' => 'required|exists:users,id',
            'student_id' => 'nullable|exists:students,id',
            'subject' => 'nullable|string|max:255',
            'body' => 'required|string|max:5000',
        ];
    }
}
