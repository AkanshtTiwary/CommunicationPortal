<?php

/**
 * CORS Configuration
 *
 * Allows the React frontend (Vite dev server on port 5173) to
 * communicate with this Laravel API. Credentials are enabled
 * to support Sanctum token-based authentication.
 */
return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        env('FRONTEND_URL', 'http://localhost:5173'),
    ],

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => true,
];
