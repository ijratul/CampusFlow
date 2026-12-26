<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected $fillable = [
        'title',
        'category',
        'event_date',
        'time_start',
        'time_range',
        'entry_opens',
        'venue',
        'organizer',
        'admission',
        'entry_note',
        'about',
        'program',
        'image_url',
        'is_live',
    ];

    protected $casts = [
        'program' => 'array',
        'is_live' => 'boolean',
        'event_date' => 'date',
    ];
}
