<?php

namespace App\Policies;

use App\Models\Meeting;
use App\Models\User;

class MeetingPolicy
{
    public function view(User $user, Meeting $meeting): bool
    {
        return $user->id === $meeting->teacher_id || $user->id === $meeting->parent_id || $user->isAdmin();
    }

    public function update(User $user, Meeting $meeting): bool
    {
        return $user->id === $meeting->teacher_id || $user->id === $meeting->parent_id;
    }

    public function delete(User $user, Meeting $meeting): bool
    {
        return $user->id === $meeting->teacher_id || $user->isAdmin();
    }
}
