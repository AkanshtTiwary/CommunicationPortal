<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MeetingResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'teacher' => $this->whenLoaded('teacher'),
            'parent' => $this->whenLoaded('parent'),
            'student' => $this->whenLoaded('student'),
            'title' => $this->title,
            'proposed_times' => $this->proposed_times,
            'confirmed_time' => $this->confirmed_time,
            'location' => $this->location,
            'meeting_link' => $this->meeting_link,
            'status' => $this->status,
            'notes' => $this->notes,
            'created_at' => $this->created_at,
        ];
    }
}
