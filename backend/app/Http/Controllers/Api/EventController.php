<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;

class EventController extends Controller
{
    public function index(Request $request)
    {
        $query = Event::orderBy('event_date');
        if ($cat = $request->query('category')) {
            $query->where('category', $cat);
        }
        if ($request->boolean('live')) {
            $query->where('is_live', true);
        }
        if ($q = $request->query('q')) {
            $query->where(fn ($sub) => $sub
                ->where('title', 'like', "%{$q}%")
                ->orWhere('venue', 'like', "%{$q}%")
                ->orWhere('organizer', 'like', "%{$q}%"));
        }
        return response()->json($query->get());
    }

    public function show(Event $event)
    {
        return response()->json($event);
    }

    public function toggleBookmark(Request $request, Event $event)
    {
        $request->user()->bookmarks()->toggle($event->id);
        return response()->json([
            'event_id' => $event->id,
            'saved' => $request->user()->bookmarks()->where('event_id', $event->id)->exists(),
        ]);
    }

    public function register(Request $request, Event $event)
    {
        $passCode = 'VU-26-' . str_pad((string) ($event->id * 100 + $request->user()->id), 4, '0', STR_PAD_LEFT);
        $request->user()->registeredEvents()->syncWithoutDetaching([$event->id => ['pass_code' => $passCode]]);
        return response()->json(['event' => $event, 'pass_code' => $passCode, 'status' => 'Registered']);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'category' => ['required', 'in:Music,Workshop,Seminar,Sports'],
            'event_date' => ['required', 'date'],
            'time_start' => ['required', 'string'],
            'time_range' => ['required', 'string'],
            'entry_opens' => ['required', 'string'],
            'venue' => ['required', 'string'],
            'organizer' => ['required', 'string'],
            'about' => ['required', 'string'],
        ]);
        return response()->json(Event::create($data), 201);
    }

    public function update(Request $request, Event $event)
    {
        $event->update($request->only(['title', 'venue', 'about', 'is_live']));
        return response()->json($event);
    }

    public function destroy(Event $event)
    {
        $event->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
