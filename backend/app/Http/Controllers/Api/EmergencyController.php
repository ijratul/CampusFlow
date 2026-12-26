<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use Illuminate\Http\Request;

class EmergencyController extends Controller
{
    public function index(Request $request)
    {
        $query = EmergencyRequest::with('user')->latest();
        if ($request->user()->role->slug === 'student') {
            $query->where('user_id', $request->user()->id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'location' => ['required', 'string', 'max:180'],
            'share_live_location' => ['sometimes', 'boolean'],
        ]);
        $req = EmergencyRequest::create([
            'user_id' => $request->user()->id,
            'location' => $data['location'],
            'share_live_location' => (bool) ($data['share_live_location'] ?? false),
            'status' => 'Dispatched',
        ]);
        return response()->json($req, 201);
    }

    public function updateStatus(Request $request, EmergencyRequest $emergencyRequest)
    {
        $data = $request->validate(['status' => ['required', 'in:Dispatched,Acknowledged,Resolved']]);
        $emergencyRequest->update($data);
        return response()->json($emergencyRequest);
    }
}
