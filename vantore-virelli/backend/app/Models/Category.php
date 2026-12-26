<?php

namespace App\Models;

use App\Enums\CatalogStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

class Category extends Model
{
    use HasFactory;

    protected $fillable = [
        'parent_id',
        'name',
        'slug',
        'description',
        'image',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'status' => CatalogStatus::class,
            'sort_order' => 'integer',
        ];
    }

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('sort_order')->orderBy('name');
    }

    public function childrenRecursive(): HasMany
    {
        return $this->children()->with('childrenRecursive');
    }

    public function activeChildrenRecursive(): HasMany
    {
        return $this->children()
            ->where('status', CatalogStatus::ACTIVE->value)
            ->with('activeChildrenRecursive');
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    /** @return Collection<int, int> */
    public function descendantIds(): Collection
    {
        $this->loadMissing('childrenRecursive');
        $ids = collect();

        $walk = function (Collection $children) use (&$walk, $ids): void {
            foreach ($children as $child) {
                $ids->push($child->id);
                $walk($child->childrenRecursive);
            }
        };

        $walk($this->childrenRecursive);

        return $ids;
    }
}
