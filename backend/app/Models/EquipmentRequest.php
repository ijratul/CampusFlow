<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EquipmentRequest extends Model
{
    protected $fillable = [
        'equipment_id',
        'user_id',
        'quantity',
        'purpose',
        'pickup_date',
        'return_date',
        'status',
        'approved_by',
    ];

    public function equipment()
    {
        return $this->belongsTo(LaboratoryEquipment::class, 'equipment_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
