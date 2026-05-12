<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Update Model
 *
 * Represents a student progress update posted by a teacher.
 * Types: grade, assignment, behavior, announcement.
 *
 * @property int $id
 * @property int $teacher_id
 * @property int $student_id
 * @property string $type
 * @property string $title
 * @property string $description
 * @property float|null $grade_value
 * @property string|null $attachment_path
 * @property bool $is_visible_to_parent
 */
class Update extends Model
{
    use HasFactory;

    protected $fillable = [
        'teacher_id',
        'student_id',
        'type',
        'title',
        'description',
        'grade_value',
        'attachment_path',
        'is_visible_to_parent',
    ];

    protected function casts(): array
    {
        return [
            'grade_value' => 'decimal:2',
            'is_visible_to_parent' => 'boolean',
        ];
    }

    // ─── Relationships ─────────────────────────────────────

    /**
     * The teacher who posted this update.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /**
     * The student this update is about.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
