<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    protected $fillable = [
        'reference',
        'user_id',
        'is_anonymous',
        'category',
        'issue_type',
        'title',
        'description',
        'location',
        'date_time_label',
        'status',
        'attachments',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'attachments' => 'array',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function updates()
    {
        return $this->hasMany(ReportUpdate::class)->latest();
    }
}
