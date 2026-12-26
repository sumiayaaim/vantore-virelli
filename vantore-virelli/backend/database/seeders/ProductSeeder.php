<?php

namespace Database\Seeders;

use App\Enums\CatalogStatus;
use App\Enums\Gender;
use App\Enums\ProductType;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    public function run(): void
    {
        $products = [
            [
                'category' => 'oud-woody',
                'name' => 'Obsidian Oud Extrait',
                'slug' => 'obsidian-oud-extrait',
                'sku' => 'VV-PF-001',
                'description' => 'A commanding extrait built around aged oud, smoked cedar and a restrained trail of saffron.',
                'type' => ProductType::PERFUME,
                'gender' => Gender::MEN,
                'price' => '285.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
                'stock' => 28,
                'featured' => true,
            ],
            [
                'category' => 'fresh-citrus',
                'name' => 'Vesper Citrus Parfum',
                'slug' => 'vesper-citrus-parfum',
                'sku' => 'VV-PF-002',
                'description' => 'Bergamot and bitter orange sharpen a mineral heart before settling into quiet vetiver and musk.',
                'type' => ProductType::PERFUME,
                'gender' => Gender::MEN,
                'price' => '210.00',
                'sale_price' => '178.00',
                'image' => 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=1200&q=85',
                'stock' => 34,
                'featured' => true,
            ],
            [
                'category' => 'floral',
                'name' => 'Iris Nocturne Eau de Parfum',
                'slug' => 'iris-nocturne-eau-de-parfum',
                'sku' => 'VV-PF-003',
                'description' => 'Powdered iris, violet leaf and midnight jasmine composed with a polished sandalwood finish.',
                'type' => ProductType::PERFUME,
                'gender' => Gender::WOMEN,
                'price' => '240.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=1200&q=85',
                'stock' => 21,
                'featured' => true,
            ],
            [
                'category' => 'amber-vanilla',
                'name' => 'Velvet Amber Essence',
                'slug' => 'velvet-amber-essence',
                'sku' => 'VV-PF-004',
                'description' => 'Luminous amber and Madagascar vanilla softened with cashmere woods for a warm, modern signature.',
                'type' => ProductType::PERFUME,
                'gender' => Gender::WOMEN,
                'price' => '265.00',
                'sale_price' => '225.00',
                'image' => 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=1200&q=85',
                'stock' => 17,
                'featured' => true,
            ],
            [
                'category' => 'mens-shirts',
                'name' => 'Noir Silk Evening Shirt',
                'slug' => 'noir-silk-evening-shirt',
                'sku' => 'VV-MN-101',
                'description' => 'A fluid evening shirt cut with a concealed placket, relaxed collar and a precise architectural drape.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::MEN,
                'price' => '190.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1200&q=85',
                'stock' => 42,
                'featured' => true,
            ],
            [
                'category' => 'mens-shirts',
                'name' => 'Plum Atelier Overshirt',
                'slug' => 'plum-atelier-overshirt',
                'sku' => 'VV-MN-102',
                'description' => 'A structured overshirt in brushed cotton twill, finished with matte hardware and generous patch pockets.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::MEN,
                'price' => '225.00',
                'sale_price' => '180.00',
                'image' => 'https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1200&q=85',
                'stock' => 25,
                'featured' => false,
            ],
            [
                'category' => 'mens-outerwear',
                'name' => 'Midnight Wool Car Coat',
                'slug' => 'midnight-wool-car-coat',
                'sku' => 'VV-MN-103',
                'description' => 'Double-faced wool shaped into a restrained car coat with clean shoulders and a soft champagne lining.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::MEN,
                'price' => '590.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85',
                'stock' => 14,
                'featured' => true,
            ],
            [
                'category' => 'mens-trousers',
                'name' => 'Graphite Pleated Trouser',
                'slug' => 'graphite-pleated-trouser',
                'sku' => 'VV-MN-104',
                'description' => 'High-rise tailoring with a single forward pleat, extended waistband and a controlled wide-leg break.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::MEN,
                'price' => '245.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?auto=format&fit=crop&w=1200&q=85',
                'stock' => 37,
                'featured' => false,
            ],
            [
                'category' => 'womens-dresses',
                'name' => 'Aubergine Column Dress',
                'slug' => 'aubergine-column-dress',
                'sku' => 'VV-WM-201',
                'description' => 'A sculpted column silhouette with an asymmetric neckline and understated draping through the waist.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::WOMEN,
                'price' => '420.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=85',
                'stock' => 19,
                'featured' => true,
            ],
            [
                'category' => 'womens-knitwear',
                'name' => 'Champagne Cashmere Knit',
                'slug' => 'champagne-cashmere-knit',
                'sku' => 'VV-WM-202',
                'description' => 'Featherweight cashmere with a close neckline, elongated cuffs and a subtly luminous neutral tone.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::WOMEN,
                'price' => '310.00',
                'sale_price' => '264.00',
                'image' => 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
                'stock' => 31,
                'featured' => false,
            ],
            [
                'category' => 'womens-tailoring',
                'name' => 'Violet Sculpted Blazer',
                'slug' => 'violet-sculpted-blazer',
                'sku' => 'VV-WM-203',
                'description' => 'A sharply sculpted blazer with a curved waist, strong lapel and hand-finished tonal buttoning.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::WOMEN,
                'price' => '475.00',
                'sale_price' => null,
                'image' => 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=85',
                'stock' => 16,
                'featured' => true,
            ],
            [
                'category' => 'womens-dresses',
                'name' => 'Lunar Satin Slip Dress',
                'slug' => 'lunar-satin-slip-dress',
                'sku' => 'VV-WM-204',
                'description' => 'Bias-cut satin with a low architectural back and fine straps, balanced by a fluid ankle-length hem.',
                'type' => ProductType::CLOTHING,
                'gender' => Gender::WOMEN,
                'price' => '350.00',
                'sale_price' => '295.00',
                'image' => 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=85',
                'stock' => 24,
                'featured' => false,
            ],
        ];

        foreach ($products as $item) {
            $categoryId = Category::query()->where('slug', $item['category'])->value('id');

            $product = Product::withTrashed()->updateOrCreate(
                ['sku' => $item['sku']],
                [
                    'category_id' => $categoryId,
                    'name' => $item['name'],
                    'slug' => $item['slug'],
                    'description' => $item['description'],
                    'product_type' => $item['type'],
                    'price' => $item['price'],
                    'sale_price' => $item['sale_price'],
                    'image' => $item['image'],
                    'image_alt' => $item['name'],
                    'gender' => $item['gender'],
                    'status' => CatalogStatus::ACTIVE,
                    'stock_quantity' => $item['stock'],
                    'is_featured' => $item['featured'],
                ]
            );

            if ($product->trashed()) {
                $product->restore();
            }
        }
    }
}
