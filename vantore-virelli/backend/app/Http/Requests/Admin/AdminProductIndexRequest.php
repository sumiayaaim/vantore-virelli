<?php

namespace App\Http\Requests\Admin;

use App\Enums\CatalogStatus;
use App\Http\Requests\ProductIndexRequest;
use Illuminate\Validation\Rule;

class AdminProductIndexRequest extends ProductIndexRequest
{
    public function rules(): array
    {
        return array_merge(parent::rules(), [
            'status' => ['nullable', Rule::enum(CatalogStatus::class)],
            'with_trashed' => ['nullable', Rule::in([true, false, 1, 0, '1', '0', 'true', 'false'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);
    }
}
