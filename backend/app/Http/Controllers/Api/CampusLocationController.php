<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CampusLocation;

class CampusLocationController extends Controller
{
    public function index()
    {
        return response()->json(CampusLocation::withCount('lostFoundItems')->get());
    }
}
