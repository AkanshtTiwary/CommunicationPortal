<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MessageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'sender_id' => $this->sender_id,
            'receiver_id' => $this->receiver_id,
            'student_id' => $this->student_id,
            'subject' => $this->subject,
            'body' => $this->body,
            'is_read' => $this->is_read,
            'sender' => $this->whenLoaded('sender'),
            'receiver' => $this->whenLoaded('receiver'),
            'student' => $this->whenLoaded('student'),
            'created_at' => $this->created_at,
        ];
    }
}
