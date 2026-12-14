<?php

use App\Http\Controllers\Api\Admin\AuthController;
use App\Http\Controllers\Api\Admin\CertificationController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\ExperienceController;
use App\Http\Controllers\Api\Admin\ProjectController;
use App\Http\Controllers\Api\Admin\ProjectMediaController;
use App\Http\Controllers\Api\Admin\SettingController;
use App\Http\Controllers\Api\Admin\SkillController;
use App\Http\Controllers\Api\Admin\WritingController;
use App\Http\Controllers\Api\PublicPortfolioController;
use Illuminate\Support\Facades\Route;

// Public Portfolio API (read-only)
Route::get('/portfolio', [PublicPortfolioController::class, 'index']);
Route::get('/projects', [PublicPortfolioController::class, 'projects']);
Route::get('/projects/{slug}', [PublicPortfolioController::class, 'showProject']);
Route::get('/writings/{slug}', [PublicPortfolioController::class, 'showWriting']);

// Admin Auth
Route::post('/admin/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

// Protected Admin API
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::put('/account', [AuthController::class, 'updateAccount']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::put('/projects/reorder', [ProjectController::class, 'reorder']);
    Route::get('/projects/{project}', [ProjectController::class, 'show']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::post('/projects/{project}', [ProjectController::class, 'update']); // Supports multipart FormData uploads
    Route::patch('/projects/{project}/toggle', [ProjectController::class, 'toggle']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);

    Route::post('/projects/{project}/media', [ProjectMediaController::class, 'store']);
    Route::patch('/projects/{project}/media/reorder', [ProjectMediaController::class, 'reorder']);
    Route::delete('/projects/{project}/media/{media}', [ProjectMediaController::class, 'destroy']);

    Route::apiResource('skills', SkillController::class)->except(['show']);
    Route::apiResource('experiences', ExperienceController::class)->except(['show']);
    Route::apiResource('certifications', CertificationController::class)->except(['show']);
    Route::apiResource('writings', WritingController::class)->except(['show']);
    Route::post('/writings/{writing}', [WritingController::class, 'update']); // Supports multipart FormData PDF uploads

    Route::get('/settings', [SettingController::class, 'index']);
    Route::post('/settings', [SettingController::class, 'update']);
});
