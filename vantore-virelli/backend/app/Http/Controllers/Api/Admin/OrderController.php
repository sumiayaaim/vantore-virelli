<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminOrderIndexRequest;
use App\Http\Requests\Admin\UpdateOrderStatusRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OrderController extends Controller
{
    public function index(AdminOrderIndexRequest $request): JsonResponse
    {
        $this->authorize('viewAny', Order::class);
        $filters = $request->validated();
        $query = Order::query()->with('items')->latest();

        if (! empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($builder) use ($search): void {
                $builder->where('order_number', 'like', "%{$search}%")
                    ->orWhere('customer_name', 'like', "%{$search}%")
                    ->orWhere('customer_email', 'like', "%{$search}%");
            });
        }

        $orders = $query->paginate($filters['per_page'] ?? 20)->withQueryString();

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

    public function show(Request $request, Order $order): JsonResponse
    {
        $this->authorize('view', $order);

        return response()->json([
            'success' => true,
            'data' => (new OrderResource($order->load('items')))->resolve($request),
        ]);
    }

    public function updateStatus(UpdateOrderStatusRequest $request, Order $order): JsonResponse
    {
        $this->authorize('update', $order);
        $nextStatus = OrderStatus::from($request->validated('status'));

        $updatedOrder = DB::transaction(function () use ($order, $nextStatus): Order {
            $lockedOrder = Order::query()->lockForUpdate()->findOrFail($order->id);

            if (! $lockedOrder->status->canTransitionTo($nextStatus)) {
                abort(409, "Order cannot move from {$lockedOrder->status->value} to {$nextStatus->value}.");
            }

            if ($nextStatus === OrderStatus::CANCELLED) {
                $lockedOrder->load('items.product');
                foreach ($lockedOrder->items as $item) {
                    $item->product?->increment('stock_quantity', $item->quantity);
                }
            }

            $lockedOrder->update(['status' => $nextStatus]);

            return $lockedOrder->load('items');
        }, 3);

        return response()->json([
            'success' => true,
            'message' => 'Order status updated.',
            'data' => (new OrderResource($updatedOrder))->resolve($request),
        ]);
    }
}
