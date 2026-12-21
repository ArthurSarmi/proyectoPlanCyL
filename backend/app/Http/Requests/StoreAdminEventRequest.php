<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAdminEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'image_url' => ['nullable', 'url', 'max:2000'],
            'source_url' => ['nullable', 'url', 'max:2000'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'price_info' => ['nullable', 'string', 'max:255'],
            'is_free' => ['sometimes', 'boolean'],
            'venue_id' => ['nullable', 'integer', 'exists:venues,id'],
            'venue' => ['nullable', 'array'],
            'venue.name' => ['required_with:venue', 'string', 'max:255'],
            'venue.address' => ['nullable', 'string', 'max:255'],
            'venue.city' => ['required_with:venue', 'string', 'max:255'],
            'venue.province' => ['required_with:venue', 'string', 'max:255'],
            'venue.latitude' => ['nullable', 'numeric', 'between:-90,90'],
            'venue.longitude' => ['nullable', 'numeric', 'between:-180,180'],
            'category_ids' => ['nullable', 'array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'primary_category_id' => ['nullable', 'integer', 'exists:categories,id'],
        ];
    }
}
