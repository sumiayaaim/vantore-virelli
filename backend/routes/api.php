<?php

use App\Http\Controllers\Api\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Api\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Api\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CartController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:api')->group(function (): void {
    Route::get('/health', fn () => response()->json([
        'success' => true,
        'message' => 'Vantore Virelli API is online.',
    ]));

    Route::middleware('throttle:auth')->prefix('auth')->group(function (): void {
        Route::post('/register', [AuthController::class, 'register']);
        Route::post('/login', [AuthController::class, 'login']);
    });

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::get('/products/{slug}', [ProductController::class, 'show']);

    Route::middleware(['auth:sanctum', 'active'])->group(function (): void {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::middleware(['customer', 'abilities:customer'])->group(function (): void {
            Route::get('/cart', [CartController::class, 'show']);
            Route::post('/cart/items', [CartController::class, 'store']);
            Route::patch('/cart/items/{cartItem}', [CartController::class, 'update'])->whereNumber('cartItem');
            Route::delete('/cart/items/{cartItem}', [CartController::class, 'destroy'])->whereNumber('cartItem');

            Route::get('/orders', [OrderController::class, 'index']);
            Route::post('/orders', [OrderController::class, 'store'])->middleware('throttle:checkout');
            Route::get('/orders/{order}', [OrderController::class, 'show'])->whereNumber('order');
        });

        Route::prefix('admin')->middleware(['admin', 'abilities:admin'])->group(function (): void {
            Route::get('/customers', [AdminCustomerController::class, 'index']);

            Route::get('/categories', [AdminCategoryController::class, 'index']);
            Route::post('/categories', [AdminCategoryController::class, 'store']);
            Route::patch('/categories/{category}', [AdminCategoryController::class, 'update'])->whereNumber('category');
            Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->whereNumber('category');

            Route::get('/products', [AdminProductController::class, 'index']);
            Route::post('/products', [AdminProductController::class, 'store']);
            Route::get('/products/{product}', [AdminProductController::class, 'show'])->whereNumber('product');
            Route::match(['put', 'patch'], '/products/{product}', [AdminProductController::class, 'update'])->whereNumber('product');
            Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->whereNumber('product');

            Route::get('/orders', [AdminOrderController::class, 'index']);
            Route::get('/orders/{order}', [AdminOrderController::class, 'show'])->whereNumber('order');
            Route::patch('/orders/{order}/status', [AdminOrderController::class, 'updateStatus'])->whereNumber('order');
        });
    });
});
