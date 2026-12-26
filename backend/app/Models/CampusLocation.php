<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CampusLocation extends Model
{
    protected $fillable = [
        'name',
        'slug',
        'building_code',
        'description',
        'floor_info',
        'open_hours',
        'sample_image_url',
    ];

    public function lostFoundItems()
    {
        return $this->hasMany(LostFoundItem::class, 'location_id');
    }
}
