<?php

namespace App\Models;

use Database\Factories\StudentFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Student Model
 *
 * Represents a student in the system. Students are linked to
 * parent and teacher users via pivot tables.
 *
 * @property int $id
 * @property string $name
 * @property string|null $dob
 * @property string $grade_level
 * @property string|null $class_section
 * @property string|null $profile_photo
 */
class Student extends Model
{
    /** @use HasFactory<StudentFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'dob',
        'grade_level',
        'class_section',
        'profile_photo',
    ];

    protected function casts(): array
    {
        return [
            'dob' => 'date',
        ];
    }

    // ─── Relationships ─────────────────────────────────────

    /**
     * Parents/guardians of this student.
     */
    public function parents(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'student_parent', 'student_id', 'parent_id')
            ->withPivot('relationship')
            ->withTimestamps();
    }

    /**
     * Teachers assigned to this student.
     */
    public function teachers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'student_teacher', 'student_id', 'teacher_id')
            ->withPivot('subject')
            ->withTimestamps();
    }

    /**
     * Progress updates for this student.
     */
    public function updates(): HasMany
    {
        return $this->hasMany(Update::class);
    }

    /**
     * Messages related to this student.
     */
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class);
    }

    /**
     * Meetings about this student.
     */
    public function meetings(): HasMany
    {
        return $this->hasMany(Meeting::class);
    }
}
