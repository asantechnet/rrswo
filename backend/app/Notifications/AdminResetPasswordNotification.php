<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class AdminResetPasswordNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly string $token,
        private readonly string $notificationLocale,
    ) {}

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $locale = in_array($this->notificationLocale, ['en', 'fa', 'ps'], true)
            ? $this->notificationLocale
            : 'en';
        $expiration = config('auth.passwords.'.config('auth.defaults.passwords').'.expire');
        $frontendUrl = rtrim((string) config('app.frontend_url'), '/');

        return (new MailMessage)
            ->subject(__('auth.reset_email.subject', [], $locale))
            ->view('emails.auth.password-reset', [
                'copy' => [
                    'action' => __('auth.reset_email.action', [], $locale),
                    'expiry' => __('auth.reset_email.expiry', ['minutes' => $expiration], $locale),
                    'fallback' => __('auth.reset_email.fallback', [], $locale),
                    'greeting' => __('auth.reset_email.greeting', ['name' => $notifiable->name], $locale),
                    'ignore' => __('auth.reset_email.ignore', [], $locale),
                    'intro' => __('auth.reset_email.intro', [], $locale),
                    'raw_link' => __('auth.reset_email.raw_link', [], $locale),
                    'title' => __('auth.reset_email.title', [], $locale),
                ],
                'direction' => $locale === 'en' ? 'ltr' : 'rtl',
                'locale' => $locale,
                'resetUrl' => $frontendUrl === '' ? null : $this->resetUrl($notifiable, $frontendUrl, $locale),
            ]);
    }

    private function resetUrl(object $notifiable, string $frontendUrl, string $locale): string
    {
        $prefix = $locale === 'en' ? '' : "/{$locale}";

        return sprintf(
            '%s%s/dashboard/reset-password/%s?email=%s',
            $frontendUrl,
            $prefix,
            rawurlencode($this->token),
            rawurlencode($notifiable->getEmailForPasswordReset()),
        );
    }
}
