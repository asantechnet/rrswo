<?php

namespace App\Mail;

use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Symfony\Component\Mailer\Envelope;
use Symfony\Component\Mailer\Exception\TransportException;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\Dsn;
use Symfony\Component\Mailer\Transport\Smtp\EsmtpTransportFactory;
use Symfony\Component\Mailer\Transport\TransportInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\RawMessage;
use Throwable;

class DatabaseSmtpTransport implements TransportInterface
{
    public function send(RawMessage $message, ?Envelope $envelope = null): ?SentMessage
    {
        try {
            $row = DB::table('email_configurations')->where('id', 1)->first();
            if (! $row || ! $row->current || ! $message instanceof Email) {
                throw new TransportException('Email is not configured.');
            }
            $settings = json_decode($row->current, true, flags: JSON_THROW_ON_ERROR);
            $message = clone $message;
            $message->from(new Address($settings['sender_email'], $settings['sender_name']));
            $dsn = new Dsn($settings['encryption'] === 'ssl' ? 'smtps' : 'smtp', $settings['host'], $settings['username'] ?: null, $settings['password'] ? Crypt::decryptString($settings['password']) : null, (int) $settings['port'], ['require_tls' => $settings['encryption'] === 'tls']);
            $transport = $this->createTransport($dsn);

            return $transport->send($message, Envelope::create($message));
        } catch (Throwable) {
            throw new TransportException('Email delivery is unavailable or email is not configured.');
        }
    }

    protected function createTransport(Dsn $dsn): TransportInterface
    {
        $transport = (new EsmtpTransportFactory)->create($dsn);
        $transport->getStream()->setTimeout(15);

        return $transport;
    }

    public function __toString(): string
    {
        return 'database-smtp';
    }
}
