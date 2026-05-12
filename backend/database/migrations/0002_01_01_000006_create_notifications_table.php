<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Notifications table migration.
 *
 * Custom notifications table (separate from Laravel's built-in notification
 * system) for in-app notification management with JSON data payload.
 */
return new class extends Migration {
    public function up(): void
    {
        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('type', 50);     // e.g., 'update_posted', 'new_message', 'meeting_request'
            $table->string('title');
            $table->text('body')->nullable();
            $table->json('data')->nullable(); // Additional metadata (links, IDs, etc.)
            $table->boolean('is_read')->default(false);
            $table->timestamps();

            $table->index(['user_id', 'is_read']);
            $table->index(['user_id', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
    }
};
