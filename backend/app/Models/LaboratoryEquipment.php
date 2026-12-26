<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LaboratoryEquipment extends Model
{
    protected $table = 'laboratory_equipment';

    protected $fillable = [
        'code',
        'name',
        'lab_room',
        'category',
        'total_qty',
        'available_qty',
        'condition',
        'description',
        'supervisor',
    ];

    public function requests()
    {
        return $this->hasMany(EquipmentRequest::class, 'equipment_id');
    }
}
