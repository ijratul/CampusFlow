<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Notice extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'source',
        'body',
        'schedule_title',
        'schedule_detail',
        'footnote',
        'published_by',
    ];
}
