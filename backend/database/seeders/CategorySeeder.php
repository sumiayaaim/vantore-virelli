<?php

namespace Database\Seeders;

use App\Enums\CatalogStatus;
use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            ['name' => 'Perfumes', 'slug' => 'perfumes', 'parent' => null, 'sort' => 1],
            ['name' => "Men's Fragrance", 'slug' => 'mens-fragrance', 'parent' => 'perfumes', 'sort' => 1],
            ['name' => 'Oud & Woody', 'slug' => 'oud-woody', 'parent' => 'mens-fragrance', 'sort' => 1],
            ['name' => 'Fresh & Citrus', 'slug' => 'fresh-citrus', 'parent' => 'mens-fragrance', 'sort' => 2],
            ['name' => "Women's Fragrance", 'slug' => 'womens-fragrance', 'parent' => 'perfumes', 'sort' => 2],
            ['name' => 'Floral', 'slug' => 'floral', 'parent' => 'womens-fragrance', 'sort' => 1],
            ['name' => 'Amber & Vanilla', 'slug' => 'amber-vanilla', 'parent' => 'womens-fragrance', 'sort' => 2],
            ['name' => 'Clothing', 'slug' => 'clothing', 'parent' => null, 'sort' => 2],
            ['name' => 'Men', 'slug' => 'men', 'parent' => 'clothing', 'sort' => 1],
            ['name' => 'Shirts', 'slug' => 'mens-shirts', 'parent' => 'men', 'sort' => 1],
            ['name' => 'Outerwear', 'slug' => 'mens-outerwear', 'parent' => 'men', 'sort' => 2],
            ['name' => 'Trousers', 'slug' => 'mens-trousers', 'parent' => 'men', 'sort' => 3],
            ['name' => 'Women', 'slug' => 'women', 'parent' => 'clothing', 'sort' => 2],
            ['name' => 'Dresses', 'slug' => 'womens-dresses', 'parent' => 'women', 'sort' => 1],
            ['name' => 'Knitwear', 'slug' => 'womens-knitwear', 'parent' => 'women', 'sort' => 2],
            ['name' => 'Tailoring', 'slug' => 'womens-tailoring', 'parent' => 'women', 'sort' => 3],
        ];

        foreach ($categories as $item) {
            $parentId = $item['parent']
                ? Category::query()->where('slug', $item['parent'])->value('id')
                : null;

            Category::query()->updateOrCreate(
                ['slug' => $item['slug']],
                [
                    'parent_id' => $parentId,
                    'name' => $item['name'],
                    'description' => 'Explore the '.$item['name'].' collection by Vantore Virelli.',
                    'status' => CatalogStatus::ACTIVE,
                    'sort_order' => $item['sort'],
                ]
            );
        }
    }
}
