<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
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
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'default_province' => ['sometimes', 'nullable', 'string', Rule::in(config('plancyl.provinces', []))],
            'avatar_url' => ['sometimes', 'nullable', 'url', 'max:500'],
        ];
    }
}
