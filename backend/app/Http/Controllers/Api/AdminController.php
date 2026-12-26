<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EmergencyRequest;
use App\Models\EquipmentRequest;
use App\Models\Report;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function users()
    {
        return response()->json(User::with(['role', 'profile'])->get());
    }

    public function updateRole(Request $request, User $user)
    {
        $data = $request->validate(['role' => ['required', 'in:student,teacher,admin']]);
        $role = Role::where('slug', $data['role'])->firstOrFail();
        $user->update(['role_id' => $role->id]);
        return response()->json($user->fresh(['role', 'profile']));
    }

    public function stats()
    {
        return response()->json([
            'users' => User::count(),
            'open_reports' => Report::where('status', '!=', 'Resolved')->count(),
            'pending_equipment_requests' => EquipmentRequest::where('status', 'Pending')->count(),
            'active_emergencies' => EmergencyRequest::where('status', 'Dispatched')->count(),
        ]);
    }
}
