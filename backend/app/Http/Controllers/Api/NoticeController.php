<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notice;
use Illuminate\Http\Request;

class NoticeController extends Controller
{
    public function index()
    {
        return response()->json(Notice::latest()->get());
    }

    public function show(Notice $notice)
    {
        return response()->json($notice);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'subtitle' => ['nullable', 'string', 'max:180'],
            'source' => ['required', 'string', 'max:120'],
            'body' => ['required', 'string'],
        ]);
        $data['published_by'] = $request->user()->id;
        return response()->json(Notice::create($data), 201);
    }

    public function destroy(Notice $notice)
    {
        $notice->delete();
        return response()->json(['message' => 'Deleted.']);
    }
}
