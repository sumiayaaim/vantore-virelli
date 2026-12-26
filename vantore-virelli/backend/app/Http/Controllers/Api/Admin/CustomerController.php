<?php

namespace App\Http\Controllers\Api\Admin;

use App\Enums\OrderStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminCustomerIndexRequest;
use App\Http\Resources\CustomerResource;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;

class CustomerController extends Controller
{
    public function index(AdminCustomerIndexRequest $request): JsonResponse
    {
        $this->authorize('viewAny', Customer::class);
        $filters = $request->validated();
        $query = Customer::query()
            ->with('user')
            ->withCount('orders')
            ->withSum([
                'orders as total_spent' => fn ($builder) => $builder
                    ->where('status', '!=', OrderStatus::CANCELLED->value),
            ], 'total_amount')
            ->withMax('orders as last_order_at', 'created_at')
            ->latest();

        if (! empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($builder) use ($search): void {
                $builder->where('phone', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($userQuery) use ($search): void {
                        $userQuery->where('name', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        }

        if (! empty($filters['status'])) {
            $query->whereHas('user', fn ($userQuery) => $userQuery
                ->where('status', $filters['status']));
        }

        $customers = $query->paginate($filters['per_page'] ?? 20)->withQueryString();

        return response()->json([
            'success' => true,
            'data' => CustomerResource::collection($customers->getCollection())->resolve($request),
            'meta' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ],
        ]);
    }
}
