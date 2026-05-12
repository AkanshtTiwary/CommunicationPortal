<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Students table migration.
 *
 * Stores student profile information including name, date of birth,
 * grade level, and class section.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('students', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->date('dob')->nullable();
            $table->string('grade_level', 10);  // e.g., "5", "6A"
            $table->string('class_section', 20)->nullable(); // e.g., "Section A"
            $table->string('profile_photo')->nullable();
            $table->timestamps();

            $table->index('grade_level');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('students');
    }
};
