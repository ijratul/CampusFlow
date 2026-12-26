<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = ['role_id', 'name', 'email', 'password', 'avatar_url'];
    protected $hidden = ['password', 'remember_token'];
    protected $casts = ['password' => 'hashed'];

    public function role() { return $this->belongsTo(Role::class); }
    public function profile() { return $this->hasOne(StudentProfile::class); }
    public function lostFoundItems() { return $this->hasMany(LostFoundItem::class); }
    public function reports() { return $this->hasMany(Report::class); }
    public function equipmentRequests() { return $this->hasMany(EquipmentRequest::class); }
    public function emergencyRequests() { return $this->hasMany(EmergencyRequest::class); }
    public function notifications() { return $this->hasMany(CampusNotification::class); }
    public function bookmarks() { return $this->belongsToMany(Event::class, 'event_bookmarks'); }
    public function registeredEvents() { return $this->belongsToMany(Event::class, 'event_registrations')->withPivot('pass_code')->withTimestamps(); }
}
