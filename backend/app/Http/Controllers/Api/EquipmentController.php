<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EquipmentRequest;
use App\Models\LaboratoryEquipment;
use Illuminate\Http\Request;

class EquipmentController extends Controller
{
    public function index()
    {
        return response()->json(LaboratoryEquipment::orderBy('name')->get());
    }

    public function requests(Request $request)
    {
        $query = EquipmentRequest::with(['equipment', 'user'])->latest();
        if ($request->user()->role->slug === 'student') {
            $query->where('user_id', $request->user()->id);
        }
        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'code' => ['required', 'string', 'unique:laboratory_equipment,code'],
            'name' => ['required', 'string', 'max:160'],
            'lab_room' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:80'],
            'total_qty' => ['required', 'integer', 'min:1'],
            'condition' => ['required', 'in:Excellent,Good,Maintenance'],
        ]);
        $data['available_qty'] = $data['total_qty'];
        return response()->json(LaboratoryEquipment::create($data), 201);
    }

    public function storeRequest(Request $request)
    {
        $data = $request->validate([
            'equipment_id' => ['required', 'exists:laboratory_equipment,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'purpose' => ['required', 'string', 'max:500'],
            'pickup_date' => ['required', 'date'],
            'return_date' => ['required', 'date', 'after_or_equal:pickup_date'],
        ]);

        $eq = LaboratoryEquipment::findOrFail($data['equipment_id']);
        abort_if($eq->available_qty < $data['quantity'], 422, 'Insufficient quantity available.');

        $req = EquipmentRequest::create([
            ...$data,
            'user_id' => $request->user()->id,
            'status' => 'Pending',
        ]);

        return response()->json($req->load('equipment'), 201);
    }

    public function updateRequestStatus(Request $request, EquipmentRequest $equipmentRequest)
    {
        $data = $request->validate(['status' => ['required', 'in:Approved,Returned,Rejected']]);
        $equipmentRequest->update(['status' => $data['status'], 'approved_by' => $request->user()->id]);

        $eq = $equipmentRequest->equipment;
        if ($data['status'] === 'Approved') {
            $eq->decrement('available_qty', min($eq->available_qty, $equipmentRequest->quantity));
        } elseif ($data['status'] === 'Returned') {
            $eq->update(['available_qty' => min($eq->total_qty, $eq->available_qty + $equipmentRequest->quantity)]);
        }

        return response()->json($equipmentRequest->fresh('equipment'));
    }
}
