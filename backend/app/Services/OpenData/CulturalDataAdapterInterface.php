<?php

namespace App\Services\OpenData;

/**
 * Contrato del Patrón Adaptador (Adapter Pattern) para consumir agendas culturales
 * de distintas fuentes de Datos Abiertos (JCyL y futuras comunidades autónomas).
 */
interface CulturalDataAdapterInterface
{
    /**
     * Identificador único de la fuente (ej. 'jcyl_open_data').
     */
    public function sourceName(): string;

    /**
     * Obtiene y normaliza los eventos culturales de la fuente externa.
     *
     * @return array<int, array{
     *     external_id: string,
     *     title: string,
     *     description: ?string,
     *     image_url: ?string,
     *     source_url: ?string,
     *     starts_at: string,
     *     ends_at: ?string,
     *     price_info: ?string,
     *     is_free: bool,
     *     venue: ?array{
     *         name: string,
     *         address: ?string,
     *         city: string,
     *         province: string,
     *         latitude: ?float,
     *         longitude: ?float
     *     },
     *     category_slugs: array<int, string>
     * }>
     */
    public function fetchEvents(int $maxRecords = 500): array;
}
