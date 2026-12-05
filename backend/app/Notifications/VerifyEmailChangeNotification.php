<?php

namespace App\Notifications;

use App\Models\PendingEmailChange;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use Illuminate\Support\Facades\URL;

class VerifyEmailChangeNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly PendingEmailChange $pendingEmailChange,
        private readonly string $administratorName,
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
        $expiration = config('auth.email_change.expire');
        $frontendUrl = rtrim((string) config('app.frontend_url'), '/');

        return (new MailMessage)
            ->subject(__('auth.email_change_email.subject', [], $locale))
            ->view('emails.auth.password-reset', [
                'copy' => [
                    'action' => __('auth.email_change_email.action', [], $locale),
                    'expiry' => __('auth.email_change_email.expiry', ['minutes' => $expiration], $locale),
                    'fallback' => __('auth.email_change_email.fallback', [], $locale),
                    'greeting' => __('auth.email_change_email.greeting', ['name' => $this->administratorName], $locale),
                    'ignore' => __('auth.email_change_email.ignore', [], $locale),
                    'intro' => __('auth.email_change_email.intro', [], $locale),
                    'raw_link' => __('auth.email_change_email.raw_link', [], $locale),
                    'title' => __('auth.email_change_email.title', [], $locale),
                ],
                'direction' => $locale === 'en' ? 'ltr' : 'rtl',
                'locale' => $locale,
                'resetUrl' => $frontendUrl === '' ? null : $this->verificationUrl($locale),
            ]);
    }

    private function verificationUrl(string $locale): string
    {
        return URL::temporarySignedRoute(
            'profile.email-change.verify',
            $this->pendingEmailChange->expires_at,
            [
                'pendingEmailChange' => $this->pendingEmailChange->id,
                'locale' => $locale,
            ],
        );
    }
}
