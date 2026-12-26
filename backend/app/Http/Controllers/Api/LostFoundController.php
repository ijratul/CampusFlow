<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CampusLocation;
use App\Models\CampusNotification;
use App\Models\ItemClaim;
use App\Models\LostFoundItem;
use Illuminate\Http\Request;

class LostFoundController extends Controller
{
    public function index(Request $request)
    {
        $query = LostFoundItem::with('location')->latest();

        if ($type = $request->query('type')) {
            $query->where('type', $type);
        }
        if ($location = $request->query('location')) {
            $query->whereHas('location', fn ($q) => $q->where('name', $location));
        }
        if ($search = $request->query('q')) {
            $query->where(fn ($q) => $q
                ->where('title', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%"));
        }
        if ($request->boolean('mine')) {
            $query->where('user_id', $request->user()->id);
        }

        return response()->json($query->get());
    }

    public function show(LostFoundItem $item)
    {
        return response()->json($item->load('location', 'claims'));
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'type' => ['required', 'in:lost,found'],
            'title' => ['required', 'string', 'max:160'],
            'location_name' => ['required', 'string', 'max:100'],
            'date_time_label' => ['nullable', 'string', 'max:80'],
            'description' => ['required', 'string'],
            'image_url' => ['nullable', 'string', 'max:255'],
        ]);

        $location = CampusLocation::firstOrCreate(
            ['name' => $data['location_name']],
            ['slug' => str()->slug($data['location_name']), 'building_code' => 'GEN']
        );

        $ref = 'LF-26-' . (400 + LostFoundItem::count() + 1);

        $item = LostFoundItem::create([
            'reference' => $ref,
            'user_id' => $request->user()->id,
            'location_id' => $location->id,
            'type' => $data['type'],
            'status' => 'open',
            'title' => $data['title'],
            'description' => $data['description'],
            'image_url' => $data['image_url'] ?? null,
            'posted_label' => $data['date_time_label'] ?? 'Just now',
        ]);

        return response()->json($item->load('location'), 201);
    }

    public function update(Request $request, LostFoundItem $item)
    {
        abort_unless($item->user_id === $request->user()->id || $request->user()->role->slug === 'admin', 403);
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:160'],
            'description' => ['sometimes', 'string'],
            'status' => ['sometimes', 'in:open,pending_review,returned'],
        ]);
        $item->update($data);
        return response()->json($item->fresh('location'));
    }

    public function destroy(Request $request, LostFoundItem $item)
    {
        abort_unless($item->user_id === $request->user()->id || $request->user()->role->slug === 'admin', 403);
        $item->delete();
        return response()->json(['message' => 'Deleted.']);
    }

    public function claims(Request $request)
    {
        $query = ItemClaim::with(['item', 'claimant'])->latest();
        if ($request->user()->role->slug === 'student') {
            $query->where('claimant_id', $request->user()->id);
        }
        return response()->json($query->get());
    }

    public function storeClaim(Request $request, LostFoundItem $item)
    {
        $data = $request->validate(['details' => ['required', 'string', 'max:1000']]);

        $claim = ItemClaim::create([
            'item_id' => $item->id,
            'claimant_id' => $request->user()->id,
            'details' => $data['details'],
            'status' => 'pending_review',
        ]);

        CampusNotification::create([
            'user_id' => $item->user_id,
            'title' => ($item->type === 'found' ? 'Claim submitted: ' : 'Match sent: ') . $item->title,
            'subtitle' => 'Campus Lost & Found desk · Pending review',
            'icon' => 'lost_found',
            'link_to' => "/lost-found/{$item->id}",
        ]);

        return response()->json($claim, 201);
    }

    public function updateClaimStatus(Request $request, ItemClaim $claim)
    {
        $data = $request->validate(['status' => ['required', 'in:approved,rejected']]);
        $claim->update(['status' => $data['status'], 'reviewed_by' => $request->user()->id]);

        if ($data['status'] === 'approved') {
            $claim->item()->update(['status' => 'returned', 'returned_at' => now()]);
        }

        return response()->json($claim->fresh('item'));
    }
}
