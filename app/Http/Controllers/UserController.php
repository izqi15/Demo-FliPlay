<?php

namespace App\Http\Controllers;

use App\Http\Resources\MediaResource;
use App\Http\Resources\UserResource;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\Request;

class UserController extends Controller
{
    // GET /api/users
public function index()
{
    return UserResource::collection(User::with('media')->get());
}
    // GET /api/users/{user}
    public function show(User $user)
    {
        return new UserResource($user->load('media'));
    }

    // GET /api/users/{user}/collection
    public function collection(User $user)
    {
        return MediaResource::collection($user->media);
    }

    // POST /api/users/{user}/collection  body: {"media_id": 3}
    public function addToCollection(Request $request, User $user)
    {
        if (auth('api')->id() !== $user->id) {
    return response()->json(['message' => 'Forbidden'], 403);
}

        $request->validate([
            'media_id' => 'required|integer|exists:media,id',
        ]);

        if ($user->media()->where('media.id', $request->media_id)->exists()) {
            return response()->json(['message' => 'Media sudah ada di koleksi'], 409);
        }

        $user->media()->attach($request->media_id);

        return response()->json(['message' => 'Media berhasil ditambahkan ke koleksi'], 201);
    }

    // DELETE /api/users/{user}/collection/{media}
    public function removeFromCollection(User $user, Media $media)
    {
        if (auth('api')->id() !== $user->id) {
    return response()->json(['message' => 'Forbidden'], 403);
}
        if (! $user->media()->where('media.id', $media->id)->exists()) {
            return response()->json(['message' => 'Media tidak ada di koleksi'], 404);
        }

        $user->media()->detach($media->id);

        return response()->json(['message' => 'Media berhasil dihapus dari koleksi']);
    }
}