<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Meeting Model
 *
 * Represents a scheduled parent-teacher meeting with support
 * for multiple proposed time slots and confirmation workflow.
 *
 * @property int $id
 * @property int $teacher_id
 * @property int $parent_id
 * @property int $student_id
 * @property string $title
 * @property array $proposed_times
 * @property \Carbon\Carbon|null $confirmed_time
 * @property string $location
 * @property string|null $meeting_link
 * @property string $status
 * @property string|null $notes
 */
class Meeting extends Model
{
    use HasFactory;

    protected $fillable = [
        'teacher_id',
        'parent_id',
        'student_id',
        'title',
        'proposed_times',
        'confirmed_time',
        'location',
        'meeting_link',
        'status',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'proposed_times' => 'array',
            'confirmed_time' => 'datetime',
        ];
    }

    // ─── Status Checks ─────────────────────────────────────

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function isConfirmed(): bool
    {
        return $this->status === 'confirmed';
    }

    public function isCancelled(): bool
    {
        return $this->status === 'cancelled';
    }

    public function isCompleted(): bool
    {
        return $this->status === 'completed';
    }

    // ─── Relationships ─────────────────────────────────────

    /**
     * The teacher who scheduled this meeting.
     */
    public function teacher(): BelongsTo
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    /**
     * The parent invited to this meeting.
     */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(User::class, 'parent_id');
    }

    /**
     * The student this meeting is about.
     */
    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class);
    }
}
