<?php

return [
    'reset_email' => [
        'action' => 'Reset password',
        'expiry' => 'This reset link expires in :minutes minutes.',
        'fallback' => 'A password-reset link is not available because the website address has not been configured. Please contact the RRSWO website administrator.',
        'greeting' => 'Hello :name,',
        'ignore' => 'If you did not request a password reset, no further action is required.',
        'intro' => 'We received a request to reset the password for your RRSWO administrator account.',
        'raw_link' => 'If the button does not work, copy and paste this link into your browser:',
        'subject' => 'Reset your RRSWO administrator password',
        'title' => 'Reset your password',
    ],
    'email_change_email' => [
        'action' => 'Verify new email address',
        'expiry' => 'This verification link expires in :minutes minutes.',
        'fallback' => 'A verification link is not available because the website address has not been configured. Please contact the RRSWO website administrator.',
        'greeting' => 'Hello :name,',
        'ignore' => 'If you did not request this email change, no further action is required and your current login email remains active.',
        'intro' => 'A request was made to change the email address for your RRSWO administrator account. Your current login email will remain active until you verify this new address.',
        'raw_link' => 'If the button does not work, copy and paste this link into your browser:',
        'subject' => 'Verify your new RRSWO administrator email',
        'title' => 'Verify your new email address',
    ],
];
