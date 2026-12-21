<?php

namespace App\Services\Weather;

use Carbon\CarbonInterface;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class OpenMeteoService
{
    /**
     * Obtiene la previsión meteorológica para unas coordenadas y fecha concretas,
     * cacheada en Laravel durante WEATHER_CACHE_TTL_MINUTES (por defecto 3 horas).
     *
     * @return ?array{
     *     date: string,
     *     temperature_max: ?float,
     *     temperature_min: ?float,
     *     temperature_avg: ?float,
     *     precipitation_probability: ?int,
     *     weather_code: int,
     *     label: string,
     *     icon: string,
     *     recommendation: string,
     *     is_rainy: bool
     * }
     */
    public function getForecastForEvent(?float $latitude, ?float $longitude, CarbonInterface $eventDate): ?array
    {
        if ($latitude === null || $longitude === null) {
            return null;
        }

        $targetDate = $eventDate->copy()->startOfDay();
        $today = now()->startOfDay();

        // Open-Meteo ofrece previsión fiable de hoy hasta 15 días vista
        if ($targetDate->lt($today) || $targetDate->gt($today->copy()->addDays(15))) {
            return null;
        }

        $dateStr = $targetDate->format('Y-m-d');
        $latKey = number_format($latitude, 2, '.', '');
        $lngKey = number_format($longitude, 2, '.', '');
        $cacheKey = "plancyl:weather:{$latKey}:{$lngKey}:{$dateStr}";
        $ttlMinutes = max(5, (int) config('plancyl.weather_cache_ttl_minutes', 180));

        return Cache::remember($cacheKey, now()->addMinutes($ttlMinutes), function () use ($latitude, $longitude, $dateStr): ?array {
            try {
                $response = Http::timeout(8)
                    ->acceptJson()
                    ->get((string) config('plancyl.open_meteo_base_url'), [
                        'latitude' => $latitude,
                        'longitude' => $longitude,
                        'daily' => 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
                        'timezone' => 'Europe/Madrid',
                        'start_date' => $dateStr,
                        'end_date' => $dateStr,
                    ]);

                if ($response->failed()) {
                    return null;
                }

                $daily = $response->json('daily');
                if (! is_array($daily) || empty($daily['time'][0])) {
                    return null;
                }

                $code = (int) ($daily['weather_code'][0] ?? 0);
                $tempMax = isset($daily['temperature_2m_max'][0]) ? round((float) $daily['temperature_2m_max'][0], 1) : null;
                $tempMin = isset($daily['temperature_2m_min'][0]) ? round((float) $daily['temperature_2m_min'][0], 1) : null;
                $tempAvg = ($tempMax !== null && $tempMin !== null) ? round(($tempMax + $tempMin) / 2, 1) : ($tempMax ?? $tempMin);
                $rainProb = isset($daily['precipitation_probability_max'][0]) ? (int) $daily['precipitation_probability_max'][0] : null;

                $mapped = $this->describeWeatherCode($code);
                $isRainy = $mapped['is_rainy'] || ($rainProb !== null && $rainProb >= 55);

                return [
                    'date' => $dateStr,
                    'temperature_max' => $tempMax,
                    'temperature_min' => $tempMin,
                    'temperature_avg' => $tempAvg,
                    'precipitation_probability' => $rainProb,
                    'weather_code' => $code,
                    'label' => $mapped['label'],
                    'icon' => $mapped['icon'],
                    'recommendation' => $this->buildRecommendation($isRainy, $tempMax, $code),
                    'is_rainy' => $isRainy,
                ];
            } catch (\Throwable) {
                return null;
            }
        });
    }

    /**
     * @return array{label: string, icon: string, is_rainy: bool}
     */
    private function describeWeatherCode(int $code): array
    {
        return match (true) {
            $code === 0 => ['label' => 'Despejado', 'icon' => 'sun', 'is_rainy' => false],
            in_array($code, [1, 2], true) => ['label' => 'Poco nuboso', 'icon' => 'cloud-sun', 'is_rainy' => false],
            $code === 3 => ['label' => 'Nuboso', 'icon' => 'cloud', 'is_rainy' => false],
            in_array($code, [45, 48], true) => ['label' => 'Niebla', 'icon' => 'cloud-fog', 'is_rainy' => false],
            in_array($code, [51, 53, 55, 56, 57], true) => ['label' => 'Llovizna', 'icon' => 'cloud-drizzle', 'is_rainy' => true],
            in_array($code, [61, 63, 65, 66, 67, 80, 81, 82], true) => ['label' => 'Lluvia', 'icon' => 'cloud-rain', 'is_rainy' => true],
            in_array($code, [71, 73, 75, 77, 85, 86], true) => ['label' => 'Nieve', 'icon' => 'snowflake', 'is_rainy' => true],
            in_array($code, [95, 96, 99], true) => ['label' => 'Tormenta', 'icon' => 'cloud-lightning', 'is_rainy' => true],
            default => ['label' => 'Variable', 'icon' => 'cloud-sun', 'is_rainy' => false],
        };
    }

    private function buildRecommendation(bool $isRainy, ?float $tempMax, int $code): string
    {
        if (in_array($code, [71, 73, 75, 77, 85, 86], true)) {
            return 'Previsión de nieve, abriga bien o prioriza interior';
        }

        if ($isRainy) {
            return 'Previsión de lluvia, lleva paraguas';
        }

        if ($tempMax !== null && $tempMax <= 10.0) {
            return 'Ambiente frío, lleva ropa de abrigo';
        }

        if ($tempMax !== null && $tempMax >= 32.0) {
            return 'Calor intenso, busca sombra e hidratación';
        }

        return 'Ideal al aire libre';
    }
}
