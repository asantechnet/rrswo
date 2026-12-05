<?php

use App\Models\PendingEmailChange;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('auth:clear-resets')->everyFifteenMinutes();
Schedule::call(fn () => PendingEmailChange::query()->where('expires_at', '<=', now())->delete())
    ->everyFifteenMinutes();
