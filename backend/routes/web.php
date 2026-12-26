<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'name' => 'Vantore Virelli API',
    'status' => 'online',
]));
