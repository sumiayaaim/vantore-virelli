<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCatalogApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_customer_cannot_access_admin_catalog_mutations(): void
    {
        Sanctum::actingAs(User::factory()->create(), ['customer']);

        $this->postJson('/api/admin/categories', [
            'name' => 'Restricted',
            'status' => 'active',
        ])->assertForbidden();
    }

    public function test_admin_can_create_a_category_and_upload_a_product_image(): void
    {
        Storage::fake('public');
        Sanctum::actingAs(User::factory()->admin()->create(), ['admin']);

        $this->getJson('/api/admin/products?per_page=100')->assertOk();

        $categoryResponse = $this->postJson('/api/admin/categories', [
            'name' => 'Limited Editions',
            'status' => 'active',
            'sort_order' => 4,
        ])->assertCreated();

        $categoryId = $categoryResponse->json('data.id');
        $response = $this->post('/api/admin/products', [
            'category_id' => $categoryId,
            'name' => 'Archive Violet Extrait',
            'sku' => 'VV-TEST-001',
            'description' => 'A limited violet extrait created for automated catalogue testing.',
            'product_type' => 'perfume',
            'price' => '240.00',
            'sale_price' => '200.00',
            'image' => UploadedFile::fake()->image('archive-violet.jpg', 900, 1200),
            'gender' => 'unisex',
            'status' => 'active',
            'stock_quantity' => 12,
            'is_featured' => true,
        ], ['Accept' => 'application/json']);

        $response->assertCreated()->assertJsonPath('data.sku', 'VV-TEST-001');
        $storedPath = $response->json('data.image');
        $this->assertStringContainsString('/storage/products/', $storedPath);
        $this->assertDatabaseHas('products', ['sku' => 'VV-TEST-001', 'category_id' => $categoryId]);
    }

    public function test_category_with_children_cannot_be_deleted(): void
    {
        Sanctum::actingAs(User::factory()->admin()->create(), ['admin']);
        $parent = Category::factory()->create();
        Category::factory()->create(['parent_id' => $parent->id]);

        $this->deleteJson("/api/admin/categories/{$parent->id}")
            ->assertConflict()
            ->assertJsonPath('success', false);
    }
}
