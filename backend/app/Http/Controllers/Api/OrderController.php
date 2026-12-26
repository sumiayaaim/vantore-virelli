<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Services\CheckoutService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function __construct(private readonly CheckoutService $checkoutService)
    {
    }

    public function index(Request $request): JsonResponse
    {
        $orders = $request->user()->customer->orders()
            ->with('items')
            ->latest()
            ->paginate(10);

        return response()->json([
            'success' => true,
            'data' => OrderResource::collection($orders->getCollection())->resolve($request),
            'meta' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'per_page' => $orders->perPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    public function store(CheckoutRequest $request): JsonResponse
    {
        $order = $this->checkoutService->checkout(
            $request->user()->customer,
            $request->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Order placed successfully.',
            'data' => (new OrderResource($order))->resolve($request),
        ], 201);
    }

    public function show(Request $request, Order $order): JsonResponse
    {
        $order->loadMissing('customer');
        $this->authorize('view', $order);

        return response()->json([
            'success' => true,
            'data' => (new OrderResource($order->load('items')))->resolve($request),
        ]);
    }
}
