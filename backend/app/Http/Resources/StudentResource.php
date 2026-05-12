<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class StudentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'dob' => $this->dob?->format('Y-m-d'),
            'grade_level' => $this->grade_level,
            'class_section' => $this->class_section,
            'profile_photo' => $this->profile_photo,
            'parents' => $this->whenLoaded('parents', function () {
                return $this->parents->map(fn($p) => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'email' => $p->email,
                    'relationship' => $p->pivot->relationship,
                ]);
            }),
            'teachers' => $this->whenLoaded('teachers', function () {
                return $this->teachers->map(fn($t) => [
                    'id' => $t->id,
                    'name' => $t->name,
                    'email' => $t->email,
                    'subject' => $t->pivot->subject,
                ]);
            }),
            'created_at' => $this->created_at,
        ];
    }
}
