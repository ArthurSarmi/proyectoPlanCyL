<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAdminEventRequest extends FormRequest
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
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:2000'],
            'source_url' => ['sometimes', 'nullable', 'url', 'max:2000'],
            'starts_at' => ['sometimes', 'required', 'date'],
            'ends_at' => ['sometimes', 'nullable', 'date'],
            'price_info' => ['sometimes', 'nullable', 'string', 'max:255'],
            'is_free' => ['sometimes', 'boolean'],
            'venue_id' => ['sometimes', 'nullable', 'integer', 'exists:venues,id'],
            'category_ids' => ['sometimes', 'array'],
            'category_ids.*' => ['integer', 'exists:categories,id'],
            'primary_category_id' => ['sometimes', 'nullable', 'integer', 'exists:categories,id'],
        ];
    }
}
