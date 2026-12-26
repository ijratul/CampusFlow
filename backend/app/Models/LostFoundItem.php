<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LostFoundItem extends Model
{
    protected $fillable = [
        'reference',
        'user_id',
        'location_id',
        'type',
        'status',
        'title',
        'description',
        'image_url',
        'posted_label',
        'returned_at',
    ];

    protected $casts = [
        'returned_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function location()
    {
        return $this->belongsTo(CampusLocation::class, 'location_id');
    }

    public function claims()
    {
        return $this->hasMany(ItemClaim::class, 'item_id');
    }
}
