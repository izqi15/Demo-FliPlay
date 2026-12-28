<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Rating extends Model
{
    protected $fillable = ['user_id', 'media_id', 'score'];
    protected $casts = ['score' => 'integer', 'media_id' => 'integer'];

    public function media()
    {
        return $this->belongsTo(Media::class, 'media_id');
    }
}
