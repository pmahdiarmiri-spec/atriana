<?php

return [

    'postmark' => [
        'token' => env('POSTMARK_USAGE_TOKEN'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'payamak' => [
        'username' => env('SMS_USERNAME'),
        'password' => env('SMS_PASSWORD'),
        'api_url' => env('SMS_API_URL', 'https://rest.payamak-panel.com/api/SendSMS/SendSMS'),
        'from' => env('SMS_FROM_NUMBER', '90005379'),
    ],
    'livekit' => [
        'url' => env('LIVEKIT_URL'),
        'key' => env('LIVEKIT_API_KEY'),
        'secret' => env('LIVEKIT_API_SECRET'),
    ],
    'shahkar' => [
        'base_url' => env('SHAHKAR_BASE_URL', 'https://s.api.ir/api/sw1/Shahkar'),
        'api_key' => env('SHAHKAR_API_KEY'),
    ],

];
