<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

// Sincronización automática cada 6 horas con Datos Abiertos de la JCyL
Schedule::command('plancyl:sync')
    ->everySixHours()
    ->withoutOverlapping();
