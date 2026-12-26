<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureCustomer
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user?->isCustomer() || ! $user->customer()->exists()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Customer access is required.',
            ], 403);
        }

        return $next($request);
    }
}
