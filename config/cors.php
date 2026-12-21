<?php

return [
    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    // Origin frontend dari .env (CORS_ALLOWED_ORIGINS), mis. Live Server atau domain Vercel.
    'allowed_origins' => array_values(array_filter(array_map(
        'trim',
        explode(',', env('CORS_ALLOWED_ORIGINS', 'http://127.0.0.1:5500,http://localhost:5500'))
    ))),

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    // Auth memakai header Bearer, bukan cookie.
    'supports_credentials' => false,
];
