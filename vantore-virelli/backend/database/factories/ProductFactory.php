<?php

namespace Database\Factories;

use App\Enums\CatalogStatus;
use App\Enums\Gender;
use App\Enums\ProductType;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = Str::title(fake()->unique()->words(3, true));

        return [
            'category_id' => Category::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.Str::lower(Str::random(5)),
            'sku' => 'VV-'.Str::upper(Str::random(8)),
            'description' => fake()->paragraphs(2, true),
            'product_type' => ProductType::CLOTHING,
            'price' => fake()->randomFloat(2, 50, 500),
            'sale_price' => null,
            'image' => 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=85',
            'image_alt' => $name,
            'gender' => Gender::UNISEX,
            'status' => CatalogStatus::ACTIVE,
            'stock_quantity' => fake()->numberBetween(5, 100),
            'is_featured' => false,
        ];
    }
}
