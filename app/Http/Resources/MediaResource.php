<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MediaResource extends JsonResource
{
    public function toArray(Request $request): array
{
    return [
        'id' => $this->id,
        'title' => $this->title,
        'type' => $this->type,
        'genre' => $this->genre,
        'release_year' => $this->release_year,
        'description' => $this->description,
        'thumbnail' => $this->thumbnail,
        'thumbnail_url' => $this->thumbnail ? asset('storage/'.$this->thumbnail) : null,
        // email tidak ikut, biar tidak bocor ke publik
        'users' => $this->whenLoaded('users', fn () => $this->users->map(fn ($u) => [
            'id' => $u->id,
            'name' => $u->name,
        ])),
    ];
}
}

