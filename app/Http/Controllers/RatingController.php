<?php

namespace App\Http\Controllers;

use App\Models\Rating;
use App\Http\Resources\MediaResource;
use Illuminate\Http\Request;

class RatingController extends Controller
{
    // Selalu batasi query berdasarkan pemilik token JWT.
    private function mine(Request $request)
    {
        return Rating::where('user_id', $request->user()->id);
    }

    public function index(Request $request)
    {
        $ratings = $this->mine($request)->with('media')->latest('updated_at')->get();

        return response()->json(['data' => $ratings->map(fn ($rating) => [
            'id' => $rating->id,
            'media_id' => $rating->media_id,
            'score' => $rating->score,
            'media' => new MediaResource($rating->media),
        ])]);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'media_id' => 'required|integer|exists:media,id',
            'score' => 'required|integer:strict|between:1,5',
        ]);

        $rating = Rating::firstOrCreate([
            'user_id' => $request->user()->id,
            'media_id' => $data['media_id'],
        ], ['score' => $data['score']]);

        if (!$rating->wasRecentlyCreated) {
            return response()->json(['message' => 'Rating sudah ada. Gunakan fitur ubah.'], 409);
        }

        return response()->json(['data' => $rating], 201);
    }

    public function update(Request $request, string $id)
    {
        $rating = $this->mine($request)->findOrFail($id);
        $rating->update($request->validate(['score' => 'required|integer:strict|between:1,5']));

        return response()->json(['data' => $rating]);
    }

    public function destroy(Request $request, string $id)
    {
        $rating = $this->mine($request)->findOrFail($id);
        $rating->delete();

        return response()->json(['message' => 'Rating dihapus.']);
    }
}
