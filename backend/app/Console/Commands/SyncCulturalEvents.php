<?php

namespace App\Console\Commands;

use App\Services\OpenData\CulturalEventSyncService;
use Illuminate\Console\Command;

class SyncCulturalEvents extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'plancyl:sync {--limit=500 : Número máximo de eventos a sincronizar}';

    /**
     * The console command description.
     */
    protected $description = 'Sincroniza eventos culturales desde Datos Abiertos de Castilla y León hacia la base de datos local.';

    public function handle(CulturalEventSyncService $syncService): int
    {
        $limit = max(1, (int) $this->option('limit'));
        $this->info("Iniciando sincronización de PlanCyL (límite: {$limit})...");

        $log = $syncService->sync($limit);

        if ($log->status === 'error') {
            $this->error("Sincronización fallida: {$log->error_message}");

            return self::FAILURE;
        }

        $this->info(
            "Sincronización completada [{$log->source}]: {$log->records_fetched} obtenidos, {$log->records_created} creados, {$log->records_updated} actualizados."
        );

        return self::SUCCESS;
    }
}
