<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Updates table migration.
 *
 * Stores student progress updates posted by teachers, including
 * grades, assignments, behavior notes, and announcements.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->enum('type', ['grade', 'assignment', 'behavior', 'announcement']);
            $table->string('title');
            $table->text('description');
            $table->decimal('grade_value', 5, 2)->nullable(); // e.g., 95.50
            $table->string('attachment_path')->nullable();
            $table->boolean('is_visible_to_parent')->default(true);
            $table->timestamps();

            // Indexes for common query patterns
            $table->index('type');
            $table->index(['student_id', 'type']);
            $table->index(['teacher_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('updates');
    }
};
