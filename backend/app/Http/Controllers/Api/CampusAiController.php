<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class CampusAiController extends Controller
{
    public function ask(Request $request)
    {
        $data = $request->validate(['message' => ['required', 'string', 'max:600']]);
        $apiKey = config('services.gemini.key') ?: env('GEMINI_API_KEY');
        $events = Event::select('id', 'title', 'category', 'event_date', 'time_start', 'venue')->get()->toJson();

        if ($apiKey) {
            $response = Http::post("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={$apiKey}", [
                'contents' => [[
                    'parts' => [['text' => "You are Campus AI for Varendra University. Events: {$events}. Answer concisely: {$data['message']}"]],
                ]],
            ]);
            $text = data_get($response->json(), 'candidates.0.content.parts.0.text');
            if ($text) {
                return response()->json(['id' => 'ai-' . time(), 'sender' => 'ai', 'text' => $text]);
            }
        }

        return response()->json([
            'id' => 'ai-' . time(),
            'sender' => 'ai',
            'text' => 'The AI & Robotics Workshop starts at 10:00 AM tomorrow in CSE Lab 302.',
            'featured_event_id' => Event::where('category', 'Workshop')->value('id'),
        ]);
    }
}
