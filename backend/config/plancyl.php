<?php

return [
    'jcyl_open_data_base_url' => env(
        'JCYL_OPEN_DATA_BASE_URL',
        'https://analisis.datosabiertos.jcyl.es/api/explore/v2.1'
    ),

    'open_meteo_base_url' => env(
        'OPEN_METEO_BASE_URL',
        'https://api.open-meteo.com/v1/forecast'
    ),

    'weather_cache_ttl_minutes' => (int) env('WEATHER_CACHE_TTL_MINUTES', 180),

    'provinces' => [
        'Ávila',
        'Burgos',
        'León',
        'Palencia',
        'Salamanca',
        'Segovia',
        'Soria',
        'Valladolid',
        'Zamora',
    ],
];
