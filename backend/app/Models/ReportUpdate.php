<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReportUpdate extends Model
{
    protected $fillable = [
        'report_id',
        'user_id',
        'label',
        'note',
        'state',
    ];

    public function report()
    {
        return $this->belongsTo(Report::class);
    }
}
