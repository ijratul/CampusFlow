<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CampusAiController;
use App\Http\Controllers\Api\CampusLocationController;
use App\Http\Controllers\Api\EmergencyController;
use App\Http\Controllers\Api\EquipmentController;
use App\Http\Controllers\Api\EventController;
use App\Http\Controllers\Api\LostFoundController;
use App\Http\Controllers\Api\NoticeController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\ReportController;
use Illuminate\Support\Facades\Route;

// Public Authentication Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Public Campus Catalog Routes
Route::get('/locations', [CampusLocationController::class, 'index']);
Route::get('/events', [EventController::class, 'index']);
Route::get('/events/{event}', [EventController::class, 'show']);
Route::get('/notices', [NoticeController::class, 'index']);
Route::get('/notices/{notice}', [NoticeController::class, 'show']);

// Anonymous Safety Concern Submission (intentionally unauthenticated)
Route::post('/reports/anonymous', [ReportController::class, 'storeAnonymous']);

// Protected Laravel Sanctum Routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth & User Profile
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
    Route::put('/user/profile', [AuthController::class, 'updateProfile']);

    // Campus Events (Bookmarks & Digital Passes)
    Route::post('/events/{event}/bookmark', [EventController::class, 'toggleBookmark']);
    Route::post('/events/{event}/register', [EventController::class, 'register']);
    Route::middleware('role:teacher,admin')->group(function () {
        Route::post('/events', [EventController::class, 'store']);
        Route::put('/events/{event}', [EventController::class, 'update']);
        Route::delete('/events/{event}', [EventController::class, 'destroy']);
    });

    // Lost & Found
    Route::get('/lost-found', [LostFoundController::class, 'index']);
    Route::get('/lost-found/claims', [LostFoundController::class, 'claims']);
    Route::get('/lost-found/{item}', [LostFoundController::class, 'show']);
    Route::post('/lost-found', [LostFoundController::class, 'store']);
    Route::put('/lost-found/{item}', [LostFoundController::class, 'update']);
    Route::delete('/lost-found/{item}', [LostFoundController::class, 'destroy']);
    Route::post('/lost-found/{item}/claims', [LostFoundController::class, 'storeClaim']);
    Route::middleware('role:teacher,admin')->patch('/lost-found/claims/{claim}', [LostFoundController::class, 'updateClaimStatus']);

    // Reports & Timeline
    Route::get('/reports', [ReportController::class, 'index']);
    Route::get('/reports/{report}', [ReportController::class, 'show']);
    Route::post('/reports', [ReportController::class, 'store']);
    Route::post('/reports/{report}/updates', [ReportController::class, 'addUpdate']);
    Route::middleware('role:teacher,admin')->patch('/reports/{report}', [ReportController::class, 'updateStatus']);

    // Laboratory Equipment & Requests
    Route::get('/equipment', [EquipmentController::class, 'index']);
    Route::get('/equipment-requests', [EquipmentController::class, 'requests']);
    Route::post('/equipment-requests', [EquipmentController::class, 'storeRequest']);
    Route::middleware('role:teacher,admin')->group(function () {
        Route::post('/equipment', [EquipmentController::class, 'store']);
        Route::patch('/equipment-requests/{equipmentRequest}', [EquipmentController::class, 'updateRequestStatus']);
    });

    // Emergency Assistance
    Route::get('/emergency-requests', [EmergencyController::class, 'index']);
    Route::post('/emergency-requests', [EmergencyController::class, 'store']);
    Route::middleware('role:admin')->patch('/emergency-requests/{emergencyRequest}', [EmergencyController::class, 'updateStatus']);

    // Notices Management (Teacher/Admin)
    Route::middleware('role:teacher,admin')->group(function () {
        Route::post('/notices', [NoticeController::class, 'store']);
        Route::delete('/notices/{notice}', [NoticeController::class, 'destroy']);
    });

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
    Route::post('/notifications/{notification}/read', [NotificationController::class, 'markRead']);

    // Campus AI (Server-side Gemini REST proxy grounded in MySQL data)
    Route::post('/campus-ai/ask', [CampusAiController::class, 'ask']);

    // Admin User & Role Management
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}/role', [AdminController::class, 'updateRole']);
        Route::get('/stats', [AdminController::class, 'stats']);
    });
});
