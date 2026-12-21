<?php

namespace App\Services;

use App\Models\Event;

/**
 * Generador de archivos de calendario estándar iCalendar (RFC 5545 / .ics).
 */
class IcsGeneratorService
{
    public function generateForEvent(Event $event): string
    {
        $event->loadMissing('venue');

        $startUtc = $event->starts_at->copy()->utc();
        $endUtc = ($event->ends_at ?? $event->starts_at->copy()->addHours(2))->copy()->utc();
        $dtStamp = now()->utc()->format('Ymd\THis\Z');
        $uid = "plancyl-event-{$event->id}@plancyl.es";

        $locationParts = array_filter([
            $event->venue?->name,
            $event->venue?->address,
            $event->venue?->city,
            $event->venue?->province,
        ]);

        $lines = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'PRODID:-//PlanCyL//Agenda Cultural Castilla y Leon//ES',
            'CALSCALE:GREGORIAN',
            'METHOD:PUBLISH',
            'BEGIN:VEVENT',
            "UID:{$uid}",
            "DTSTAMP:{$dtStamp}",
            'DTSTART:'.$startUtc->format('Ymd\THis\Z'),
            'DTEND:'.$endUtc->format('Ymd\THis\Z'),
            'SUMMARY:'.$this->escapeText($event->title),
        ];

        if ($event->description) {
            $lines[] = 'DESCRIPTION:'.$this->escapeText(mb_substr($event->description, 0, 1200));
        }

        if ($locationParts !== []) {
            $lines[] = 'LOCATION:'.$this->escapeText(implode(', ', $locationParts));
        }

        if ($event->source_url) {
            $lines[] = 'URL:'.$event->source_url;
        }

        $lines[] = 'END:VEVENT';
        $lines[] = 'END:VCALENDAR';

        return implode("\r\n", $lines)."\r\n";
    }

    private function escapeText(string $text): string
    {
        $escaped = str_replace(
            ['\\', ';', ',', "\r\n", "\r", "\n"],
            ['\\\\', '\;', '\,', '\n', '\n', '\n'],
            $text
        );

        return trim($escaped);
    }
}
