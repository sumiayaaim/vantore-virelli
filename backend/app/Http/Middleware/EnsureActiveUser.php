<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveUser
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->user()?->isActive()) {
            return new JsonResponse([
                'success' => false,
                'message' => 'Your account is not active.',
            ], 403);
        }

        return $next($request);
    }
}
