<?php

use App\Http\Controllers\Api\AboutSettingsController;
use App\Http\Controllers\Api\Auth\AuthenticatedSessionController;
use App\Http\Controllers\Api\Auth\NewPasswordController;
use App\Http\Controllers\Api\Auth\PasswordResetLinkController;
use App\Http\Controllers\Api\BlogCategoryController;
use App\Http\Controllers\Api\BlogPostController;
use App\Http\Controllers\Api\BrandingController;
use App\Http\Controllers\Api\DashboardOverviewController;
use App\Http\Controllers\Api\EmailChangeVerificationController;
use App\Http\Controllers\Api\EmailConfigurationController;
use App\Http\Controllers\Api\FooterSettingsController;
use App\Http\Controllers\Api\HomeHeroController;
use App\Http\Controllers\Api\InformationEntryController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ProgramCategoryController;
use App\Http\Controllers\Api\ProgramController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\PublicBlogController;
use App\Http\Controllers\Api\PublicProgramController;
use App\Http\Controllers\Api\PublicVacancyController;
use App\Http\Controllers\Api\SectionSettingsController;
use App\Http\Controllers\Api\ServiceController;
use App\Http\Controllers\Api\VacancyController;
use App\Http\Controllers\Api\WebsiteOptionsController;
use Illuminate\Support\Facades\Route;

Route::get('/profile/email-change/verify/{pendingEmailChange}', EmailChangeVerificationController::class)
    ->middleware('signed')
    ->name('profile.email-change.verify');

Route::get('/footer-settings', [FooterSettingsController::class, 'show']);
Route::middleware('auth:sanctum')->put('/footer-settings', [FooterSettingsController::class, 'update']);

Route::get('/section-settings/{section}', [SectionSettingsController::class, 'show'])->whereIn('section', ['testimonial', 'banner']);
Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/dashboard/overview', DashboardOverviewController::class);
    Route::get('/section-settings/{section}/edit', [SectionSettingsController::class, 'edit'])->whereIn('section', ['testimonial', 'banner']);
    Route::put('/section-settings/{section}', [SectionSettingsController::class, 'update'])->whereIn('section', ['testimonial', 'banner']);
});

Route::get('/branding', [BrandingController::class, 'show']);
Route::get('/website-options', [WebsiteOptionsController::class, 'show']);
Route::get('/home-hero', [HomeHeroController::class, 'show']);
Route::middleware('auth:sanctum')->get('/home-hero/edit', [HomeHeroController::class, 'edit']);
Route::middleware('auth:sanctum')->put('/home-hero', [HomeHeroController::class, 'update']);
Route::get('/public/information/{type}', [InformationEntryController::class, 'publicIndex'])->whereIn('type', ['policies', 'reports', 'success-story']);
Route::get('/public/information/{type}/{id}/pdf', [InformationEntryController::class, 'pdf'])->whereIn('type', ['policies', 'reports'])->whereNumber('id');
Route::get('/about-settings', [AboutSettingsController::class, 'show']);
Route::middleware('auth:sanctum')->get('/about-settings/edit', [AboutSettingsController::class, 'edit']);
Route::middleware('auth:sanctum')->put('/about-settings', [AboutSettingsController::class, 'update']);
Route::get('/public/blog-posts', [PublicBlogController::class, 'index']);
Route::get('/public/projects', [ProjectController::class, 'publicIndex']);
Route::get('/public/programs', [PublicProgramController::class, 'index']);
Route::get('/public/program-categories', [PublicProgramController::class, 'categories']);
Route::get('/public/services', [ServiceController::class, 'publicIndex']);
Route::get('/public/vacancies', [PublicVacancyController::class, 'index']);
Route::get('/public/vacancies/{slug}', [PublicVacancyController::class, 'show']);
Route::get('/public/blog-posts/{slug}', [PublicBlogController::class, 'show']);
Route::get('/public/programs/{slug}', [PublicProgramController::class, 'show']);

// POST is intentional: PHP reliably populates multipart file uploads for POST
// requests, while PUT multipart handling varies by server/runtime.
Route::middleware('auth:sanctum')->post('/branding', [BrandingController::class, 'update']);
Route::middleware('auth:sanctum')->put('/website-options', [WebsiteOptionsController::class, 'update']);

Route::middleware('auth:sanctum')->apiResource('media', MediaController::class)
    ->only(['index', 'store', 'destroy']);

Route::middleware('auth:sanctum')->group(function (): void {
    Route::get('/information/{type}', [InformationEntryController::class, 'index'])->whereIn('type', ['policies', 'reports', 'success-story']);
    Route::get('/information/{type}/{id}', [InformationEntryController::class, 'show'])->whereIn('type', ['policies', 'reports', 'success-story'])->whereNumber('id');
    Route::post('/information/{type}', [InformationEntryController::class, 'store'])->whereIn('type', ['policies', 'reports', 'success-story']);
    Route::post('/information/{type}/{id}', [InformationEntryController::class, 'update'])->whereIn('type', ['policies', 'reports', 'success-story'])->whereNumber('id');
    Route::delete('/information/{type}/{id}', [InformationEntryController::class, 'destroy'])->whereIn('type', ['policies', 'reports', 'success-story'])->whereNumber('id');
    Route::apiResource('projects', ProjectController::class);
    Route::apiResource('programs', ProgramController::class);
    Route::apiResource('program-categories', ProgramCategoryController::class)
        ->parameters(['program-categories' => 'programCategory'])
        ->only(['index', 'store', 'update', 'destroy']);
    Route::apiResource('services', ServiceController::class);
    Route::apiResource('vacancies', VacancyController::class);
    Route::apiResource('blog-posts', BlogPostController::class)->parameters(['blog-posts' => 'blogPost']);
    Route::apiResource('blog-categories', BlogCategoryController::class)->parameters(['blog-categories' => 'blogCategory'])->only(['index', 'store', 'update', 'destroy']);
});

Route::prefix('auth')->group(function (): void {
    Route::post('/login', [AuthenticatedSessionController::class, 'store'])
        ->middleware('throttle:auth-login');
    Route::post('/forgot-password', [PasswordResetLinkController::class, 'store'])
        ->middleware('throttle:password-reset');
    Route::post('/reset-password', [NewPasswordController::class, 'store'])
        ->middleware('throttle:password-reset');

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/me', [AuthenticatedSessionController::class, 'show']);
        Route::post('/logout', [AuthenticatedSessionController::class, 'destroy']);
    });
});

Route::middleware('auth:sanctum')->prefix('profile')->group(function (): void {
    Route::post('/', [ProfileController::class, 'update']);
    Route::put('/password', [ProfileController::class, 'updatePassword']);
    Route::post('/email-change', [ProfileController::class, 'requestEmailChange'])
        ->middleware('throttle:email-change');
});

Route::middleware('auth:sanctum')->prefix('email-configuration')->group(function (): void {
    Route::get('/', [EmailConfigurationController::class, 'show']);
    Route::put('/', [EmailConfigurationController::class, 'update']);
    Route::post('/undo', [EmailConfigurationController::class, 'undo']);
    Route::post('/test', [EmailConfigurationController::class, 'test'])->middleware('throttle:email-test');
});
