<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Meetings table migration.
 *
 * Supports the meeting scheduling workflow where teachers propose
 * multiple time slots and parents confirm one.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('meetings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('parent_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained()->cascadeOnDelete();
            $table->string('title');
            $table->json('proposed_times');            // Array of datetime strings
            $table->datetime('confirmed_time')->nullable();
            $table->enum('location', ['in_person', 'video_call', 'phone'])->default('in_person');
            $table->string('meeting_link')->nullable(); // Video call URL
            $table->enum('status', ['pending', 'confirmed', 'cancelled', 'completed'])->default('pending');
            $table->text('notes')->nullable();
            $table->timestamps();

            // Indexes for listing and filtering
            $table->index(['teacher_id', 'status']);
            $table->index(['parent_id', 'status']);
            $table->index('confirmed_time');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('meetings');
    }
};
