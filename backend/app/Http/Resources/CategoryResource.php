<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CategoryResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $children = match (true) {
            $this->resource->relationLoaded('activeChildrenRecursive') => $this->activeChildrenRecursive,
            $this->resource->relationLoaded('childrenRecursive') => $this->childrenRecursive,
            default => collect(),
        };

        return [
            'id' => $this->id,
            'parent_id' => $this->parent_id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'image' => $this->image,
            'status' => $this->status->value,
            'sort_order' => $this->sort_order,
            'children' => self::collection($children),
        ];
    }
}
