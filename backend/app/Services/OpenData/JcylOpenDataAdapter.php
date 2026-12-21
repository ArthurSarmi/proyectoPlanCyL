<?php

namespace App\Services\OpenData;

use Carbon\Carbon;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class JcylOpenDataAdapter implements CulturalDataAdapterInterface
{
    private const PAGE_SIZE = 100;

    public function sourceName(): string
    {
        return 'jcyl_open_data';
    }

    public function fetchEvents(int $maxRecords = 500): array
    {
        $baseUrl = rtrim((string) config('plancyl.jcyl_open_data_base_url'), '/');
        $datasetId = (string) config('plancyl.jcyl_dataset_id');
        $endpoint = "{$baseUrl}/catalog/datasets/{$datasetId}/records";

        $normalized = [];
        $offset = 0;

        while (count($normalized) < $maxRecords) {
            $limit = min(self::PAGE_SIZE, $maxRecords - count($normalized));

            $response = Http::timeout(20)
                ->acceptJson()
                ->get($endpoint, [
                    'limit' => $limit,
                    'offset' => $offset,
                    'order_by' => 'fecha_inicio asc',
                ]);

            if ($response->failed()) {
                throw new RuntimeException(
                    "Error al consultar la API de Datos Abiertos de la JCyL (HTTP {$response->status()})."
                );
            }

            $payload = $response->json();
            $records = $payload['results'] ?? [];

            if (! is_array($records) || $records === []) {
                break;
            }

            foreach ($records as $record) {
                if (! is_array($record)) {
                    continue;
                }

                $item = $this->normalizeRecord($record);
                if ($item !== null) {
                    $normalized[] = $item;
                }
            }

            $offset += count($records);
            $totalCount = (int) ($payload['total_count'] ?? 0);

            if ($offset >= $totalCount || count($records) < $limit) {
                break;
            }
        }

        return $normalized;
    }

    /**
     * @param  array<string, mixed>  $record
     * @return ?array<string, mixed>
     */
    public function normalizeRecord(array $record): ?array
    {
        $title = $this->cleanText($record['titulo'] ?? null);
        $rawId = $record['id_evento'] ?? null;
        $startDate = $record['fecha_inicio'] ?? null;

        if ($title === null || $startDate === null) {
            return null;
        }

        $startsAt = $this->combineDateTime((string) $startDate, $record['hora_inicio'] ?? null);
        if ($startsAt === null) {
            return null;
        }

        $endsAt = null;
        if (! empty($record['fecha_fin'])) {
            $endsAt = $this->combineDateTime((string) $record['fecha_fin'], $record['hora_fin'] ?? null);
        } elseif (! empty($record['hora_fin'])) {
            $endsAt = $this->combineDateTime((string) $startDate, $record['hora_fin']);
        }

        $externalId = $rawId !== null && $rawId !== ''
            ? 'jcyl-'.$rawId.'-'.$startsAt->format('YmdHi')
            : 'jcyl-'.md5($title.'|'.$startsAt->toIso8601String().'|'.($record['lugar_celebracion'] ?? ''));

        $priceInfo = $this->cleanText($record['precio'] ?? null);
        $rawImage = $record['imagen_evento_ampliada'] ?? $record['imagen_evento'] ?? null;

        return [
            'external_id' => $externalId,
            'title' => mb_substr($title, 0, 255),
            'description' => $this->cleanHtmlDescription($record['descripcion'] ?? null),
            'image_url' => $this->cleanUrl($rawImage),
            'source_url' => $this->cleanUrl($record['enlace_contenido'] ?? null),
            'starts_at' => $startsAt->format('Y-m-d H:i:s'),
            'ends_at' => $endsAt?->format('Y-m-d H:i:s'),
            'price_info' => $priceInfo !== null ? mb_substr($priceInfo, 0, 255) : null,
            'is_free' => $this->detectIsFree($priceInfo),
            'venue' => $this->normalizeVenue($record),
            'category_slugs' => $this->mapCategories(
                $record['categoria'] ?? null,
                $record['tematica'] ?? null,
                $record['destinatarios'] ?? null
            ),
        ];
    }

    /**
     * Determina si el evento es gratuito SOLO cuando el texto de precio lo indica
     * explícitamente (gratis/gratuito/entrada libre/importe 0). Vacío => false.
     */
    public function detectIsFree(?string $priceInfo): bool
    {
        if ($priceInfo === null || trim($priceInfo) === '') {
            return false;
        }

        $normalized = mb_strtolower(trim($priceInfo));

        if (preg_match('/\b(gratis|gratuit[oa]s?|entrada\s+libre|acceso\s+libre|libre\s+hasta)\b/u', $normalized) === 1) {
            return true;
        }

        if (preg_match('/^0([.,]0{1,2})?\s*(€|eur|euros?)?$/u', $normalized) === 1) {
            return true;
        }

        return false;
    }

    /**
     * @param  array<string, mixed>  $record
     * @return ?array<string, mixed>
     */
    private function normalizeVenue(array $record): ?array
    {
        $name = $this->cleanText($record['lugar_celebracion'] ?? null);
        $city = $this->cleanText($record['nombre_localidad'] ?? null);
        $province = $this->cleanText($record['nombre_provincia'] ?? null);

        if ($name === null && $city === null && $province === null) {
            return null;
        }

        $street = $this->cleanText($record['calle'] ?? null);
        $postalCode = $this->cleanText($record['cp'] ?? null);
        $addressParts = array_filter([$street, $postalCode]);
        $address = $addressParts !== [] ? implode(', ', $addressParts) : null;

        $lat = $record['latitud'] ?? ($record['posicion']['lat'] ?? null);
        $lng = $record['longitud'] ?? ($record['posicion']['lon'] ?? null);

        return [
            'name' => mb_substr($name ?? ($city ?? 'Espacio cultural'), 0, 255),
            'address' => $address !== null ? mb_substr($address, 0, 255) : null,
            'city' => mb_substr($city ?? ($province ?? 'Castilla y León'), 0, 255),
            'province' => mb_substr($province ?? 'Castilla y León', 0, 255),
            'latitude' => is_numeric($lat) ? round((float) $lat, 7) : null,
            'longitude' => is_numeric($lng) ? round((float) $lng, 7) : null,
        ];
    }

    /**
     * Mapea categoría, temática y destinatarios de JCyL a slugs de PlanCyL.
     * El primer elemento del array devuelto es la categoría principal (`is_primary = true`).
     *
     * @return array<int, string>
     */
    private function mapCategories(mixed $categoria, mixed $tematica, mixed $destinatarios): array
    {
        $cat = mb_strtolower((string) $categoria);
        $tem = mb_strtolower((string) $tematica);
        $dest = mb_strtolower((string) $destinatarios);

        $slugs = [];

        // Priorizar temática específica para mejorar clasificación de JCyL
        if (str_contains($tem, 'taller') || str_contains($tem, 'curso')) {
            $slugs[] = 'talleres';
        } elseif (str_contains($tem, 'concierto') || str_contains($cat, 'concierto') || str_contains($cat, 'música') || str_contains($cat, 'musica')) {
            $slugs[] = 'musica';
        } elseif (str_contains($tem, 'cine') || str_contains($cat, 'cine')) {
            $slugs[] = 'cine';
        } elseif (str_contains($tem, 'exposici') || str_contains($cat, 'exposici')) {
            $slugs[] = 'exposiciones';
        } elseif (
            str_contains($tem, 'teatro')
            || str_contains($tem, 'danza')
            || str_contains($tem, 'circo')
            || str_contains($tem, 'magia')
            || str_contains($cat, 'espect')
        ) {
            $slugs[] = 'teatro';
        } elseif (
            str_contains($tem, 'lectura')
            || str_contains($tem, 'cuentacuentos')
            || str_contains($tem, 'conferencia')
            || str_contains($tem, 'presentaci')
            || str_contains($tem, 'foro')
            || str_contains($cat, 'libro')
            || str_contains($cat, 'conferencia')
        ) {
            $slugs[] = 'literatura';
        } elseif (str_contains($cat, 'feria') || str_contains($tem, 'fiesta') || str_contains($tem, 'visita') || str_contains($tem, 'patrimonio')) {
            $slugs[] = 'patrimonio';
        } else {
            $slugs[] = 'otros';
        }

        // Categoría secundaria para público infantil / familiar
        if (str_contains($dest, 'infantil') || str_contains($dest, 'familiar') || str_contains($tem, 'cuentacuentos')) {
            if (! in_array('infantil', $slugs, true)) {
                $slugs[] = 'infantil';
            }
        }

        return array_values(array_unique($slugs));
    }

    private function combineDateTime(string $date, mixed $time): ?Carbon
    {
        try {
            $parsed = Carbon::parse($date);
        } catch (\Throwable) {
            return null;
        }

        if (is_string($time) && preg_match('/(\d{1,2})[:.](\d{2})/', $time, $matches) === 1) {
            $hour = min(23, max(0, (int) $matches[1]));
            $minute = min(59, max(0, (int) $matches[2]));
            $parsed->setTime($hour, $minute, 0);
        } else {
            $parsed->setTime(0, 0, 0);
        }

        return $parsed;
    }

    private function cleanText(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $decoded = html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $trimmed = trim(preg_replace('/\s+/u', ' ', $decoded) ?? '');

        return $trimmed !== '' ? $trimmed : null;
    }

    private function cleanHtmlDescription(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $withBreaks = preg_replace('/<\s*(br|\/p|\/div|\/li)\s*\/?>/i', "\n", $value) ?? $value;
        $stripped = strip_tags($withBreaks);
        $decoded = html_entity_decode($stripped, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $normalized = preg_replace("/[ \t]+/", ' ', $decoded) ?? $decoded;
        $normalized = preg_replace("/\n{3,}/", "\n\n", $normalized) ?? $normalized;
        $trimmed = trim($normalized);

        return $trimmed !== '' ? $trimmed : null;
    }

    private function cleanUrl(mixed $value): ?string
    {
        if (! is_string($value) || trim($value) === '') {
            return null;
        }

        $decoded = trim(html_entity_decode($value, ENT_QUOTES | ENT_HTML5, 'UTF-8'));

        return filter_var($decoded, FILTER_VALIDATE_URL) !== false ? $decoded : null;
    }
}
