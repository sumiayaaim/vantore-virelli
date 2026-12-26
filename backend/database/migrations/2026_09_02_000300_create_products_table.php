<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('category_id')
                ->constrained()
                ->cascadeOnUpdate()
                ->restrictOnDelete();
            $table->string('name', 180);
            $table->string('slug', 220)->unique();
            $table->string('sku', 80)->unique();
            $table->longText('description');
            $table->enum('product_type', ['perfume', 'clothing'])->index();
            $table->decimal('price', 12, 2);
            $table->decimal('sale_price', 12, 2)->nullable();
            $table->string('image');
            $table->string('image_alt', 180)->nullable();
            $table->enum('gender', ['men', 'women', 'unisex'])->index();
            $table->enum('status', ['active', 'inactive'])->default('active')->index();
            $table->unsignedInteger('stock_quantity')->default(0);
            $table->boolean('is_featured')->default(false)->index();
            $table->timestamps();
            $table->softDeletes();

            $table->index(['category_id', 'status']);
            $table->index(['product_type', 'gender', 'status']);
            $table->index(['name', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
