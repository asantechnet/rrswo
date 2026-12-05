<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('auth-login', function (Request $request): Limit {
            return Limit::perMinute(5)
                ->by($this->throttleKey('login', $request))
                ->response(fn (Request $request, array $headers) => response()->json([
                    'code' => 'LOGIN_THROTTLED',
                    'message' => 'Too many sign-in attempts. Please try again later.',
                ], 429, $headers));
        });

        RateLimiter::for('password-reset', function (Request $request): Limit {
            return Limit::perHour(5)
                ->by($this->throttleKey('password-reset', $request))
                ->response(fn (Request $request, array $headers) => response()->json([
                    'code' => 'PASSWORD_RESET_THROTTLED',
                    'message' => 'Too many password reset attempts. Please try again later.',
                ], 429, $headers));
        });

        RateLimiter::for('email-change', function (Request $request): Limit {
            return Limit::perHour(5)
                ->by(sprintf('email-change:%s:%s', $request->user()?->id, $request->ip()))
                ->response(fn (Request $request, array $headers) => response()->json([
                    'code' => 'EMAIL_CHANGE_THROTTLED',
                    'message' => 'Too many email-change requests. Please try again later.',
                ], 429, $headers));
        });
    }

    private function throttleKey(string $prefix, Request $request): string
    {
        return sprintf(
            '%s:%s:%s',
            $prefix,
            Str::lower((string) $request->input('email')),
            $request->ip(),
        );
    }
}
