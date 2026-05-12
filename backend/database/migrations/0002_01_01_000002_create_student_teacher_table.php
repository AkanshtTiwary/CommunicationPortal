<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Student-Teacher pivot table.
 *
 * Links students to their teacher users with the subject
 * the teacher is responsible for.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('student_teacher', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->string('subject', 100);
            $table->timestamps();

            $table->unique(['student_id', 'teacher_id', 'subject']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('student_teacher');
    }
};
