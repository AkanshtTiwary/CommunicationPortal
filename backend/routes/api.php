<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\UpdateController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\MeetingController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\Admin\UserController;
use App\Http\Controllers\Api\Admin\StudentController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public auth
Route::post('/login', [AuthController::class, 'login']);

// Authenticated routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Dashboard (role-aware)
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);

    // Admin routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        // Users
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::delete('/users/{user}', [UserController::class, 'destroy']);

        // Students
        Route::get('/students', [StudentController::class, 'index']);
        Route::post('/students', [StudentController::class, 'store']);
        Route::post('/students/{student}/assign-parent', [StudentController::class, 'assignParent']);
        Route::post('/students/{student}/assign-teacher', [StudentController::class, 'assignTeacher']);
        
        // Activity Logs
        Route::get('/activity-logs', [\App\Http\Controllers\Api\Admin\ActivityLogController::class, 'index']);
    });

    // Updates (teacher posts, parent views)
    Route::middleware('role:teacher,parent')->group(function () {
        Route::get('/updates', [UpdateController::class, 'index']);
    });
    Route::middleware('role:teacher')->group(function () {
        Route::post('/updates', [UpdateController::class, 'store']);
        Route::delete('/updates/{update}', [UpdateController::class, 'destroy']);
    });

    // Messages
    Route::middleware('role:teacher,parent')->group(function () {
        Route::get('/conversations', [MessageController::class, 'conversations']);
        Route::get('/conversations/{userId}', [MessageController::class, 'messages']);
        Route::post('/messages', [MessageController::class, 'store']);
    });

    // Meetings
    Route::middleware('role:teacher,parent')->group(function () {
        Route::get('/meetings', [MeetingController::class, 'index']);
    });
    Route::middleware('role:teacher')->group(function () {
        Route::post('/meetings', [MeetingController::class, 'store']);
        Route::put('/meetings/{meeting}/complete', [MeetingController::class, 'complete']);
        Route::put('/meetings/{meeting}/cancel', [MeetingController::class, 'cancel']);
    });
    Route::middleware('role:parent')->group(function () {
        Route::put('/meetings/{meeting}/confirm', [MeetingController::class, 'confirm']);
        Route::put('/meetings/{meeting}/decline', [MeetingController::class, 'decline']);
    });

    // Admin can also fetch users list (for dropdowns in teacher/parent pages)
    Route::middleware('role:admin,teacher,parent')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
    });
});
