<?php

use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// CRUD Media (index, show, store, update, destroy)
Route::apiResource('media', MediaController::class)
    ->parameters(['media' => 'media']);

// User & koleksi media (custom action)
Route::get('/users/{user}', [UserController::class, 'show']);
Route::get('/users/{user}/collection', [UserController::class, 'collection']);
Route::post('/users/{user}/collection', [UserController::class, 'addToCollection']);
Route::delete('/users/{user}/collection/{media}', [UserController::class, 'removeFromCollection']);