<!DOCTYPE html>
<html dir="{{ $direction }}" lang="{{ $locale }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $copy['title'] }}</title>
</head>
<body style="margin:0;padding:0;background:#f4f7fc;color:#18213d;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;background:#f4f7fc;">
        <tr>
            <td style="padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #dce3f0;border-radius:12px;overflow:hidden;">
                    <tr>
                        <td style="padding:28px 32px;background:#0e2366;color:#ffffff;text-align:{{ $direction === 'rtl' ? 'right' : 'left' }};">
                            <p style="margin:0;font-size:13px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">RRSWO</p>
                            <h1 style="margin:8px 0 0;font-size:24px;line-height:1.35;font-weight:700;">{{ $copy['title'] }}</h1>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding:32px;text-align:{{ $direction === 'rtl' ? 'right' : 'left' }};font-size:16px;line-height:1.7;">
                            <p style="margin:0 0 16px;">{{ $copy['greeting'] }}</p>
                            <p style="margin:0 0 24px;">{{ $copy['intro'] }}</p>

                            @if ($resetUrl)
                                <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 24px;">
                                    <tr>
                                        <td style="border-radius:8px;background:#647eea;">
                                            <a href="{{ $resetUrl }}" style="display:inline-block;padding:13px 20px;color:#ffffff;font-size:15px;font-weight:700;line-height:1;text-decoration:none;">{{ $copy['action'] }}</a>
                                        </td>
                                    </tr>
                                </table>

                                <p style="margin:0 0 8px;font-size:13px;color:#566078;">{{ $copy['raw_link'] }}</p>
                                <p style="margin:0 0 24px;word-break:break-all;">
                                    <a href="{{ $resetUrl }}" style="color:#0e2366;text-decoration:underline;">{{ $resetUrl }}</a>
                                </p>
                            @else
                                <p style="margin:0 0 24px;padding:14px 16px;border:1px solid #dce3f0;background:#f7f9fd;color:#3f4962;">{{ $copy['fallback'] }}</p>
                            @endif

                            <p style="margin:0 0 12px;padding:14px 16px;border-inline-start:4px solid #647eea;background:#f7f9fd;color:#3f4962;font-size:14px;">{{ $copy['expiry'] }}</p>
                            <p style="margin:0;color:#566078;font-size:14px;">{{ $copy['ignore'] }}</p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
