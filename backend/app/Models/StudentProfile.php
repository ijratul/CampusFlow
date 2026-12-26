<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class StudentProfile extends Model
{
    protected $fillable = [
        'user_id',
        'student_id',
        'department',
        'campus',
        'university',
        'phone',
        'notification_preferences',
        'location_sharing_ask',
        'emergency_contacts',
    ];

    protected $casts = [
        'notification_preferences' => 'array',
        'emergency_contacts' => 'array',
        'location_sharing_ask' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
