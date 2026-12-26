<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Report;
use App\Models\ReportUpdate;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $query = Report::with('updates')->latest();
        if ($request->user()->role->slug === 'student') {
            $query->where('user_id', $request->user()->id);
        }
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }
        return response()->json($query->get());
    }

    public function show(Request $request, Report $report)
    {
        if ($request->user()->role->slug === 'student' && $report->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }
        return response()->json($report->load('updates'));
    }

    public function store(Request $request)
    {
        return $this->persistReport($request, $request->boolean('is_anonymous') ? null : $request->user()->id);
    }

    public function storeAnonymous(Request $request)
    {
        $request->merge(['category' => 'Security', 'is_anonymous' => true]);
        return $this->persistReport($request, null);
    }

    private function persistReport(Request $request, ?int $userId)
    {
        $data = $request->validate([
            'category' => ['required', 'in:Classroom,Laboratory,Security,Facilities'],
            'issue_type' => ['required', 'string', 'max:100'],
            'title' => ['required', 'string', 'max:160'],
            'description' => ['required', 'string'],
            'location' => ['required', 'string', 'max:160'],
            'date_time_label' => ['nullable', 'string', 'max:80'],
            'is_anonymous' => ['sometimes', 'boolean'],
            'attachments' => ['sometimes', 'array'],
        ]);

        $report = Report::create([
            'reference' => '#CF-' . (1043 + Report::count()),
            'user_id' => $userId,
            'is_anonymous' => (bool) ($data['is_anonymous'] ?? false),
            'category' => $data['category'],
            'issue_type' => $data['issue_type'],
            'title' => $data['title'],
            'description' => $data['description'],
            'location' => $data['location'],
            'date_time_label' => $data['date_time_label'] ?? now()->format('d M · g:i A'),
            'status' => 'Pending',
            'attachments' => $data['attachments'] ?? [],
        ]);

        ReportUpdate::create([
            'report_id' => $report->id,
            'user_id' => $userId,
            'label' => 'Submitted',
            'state' => 'active',
        ]);

        return response()->json($report->load('updates'), 201);
    }

    public function addUpdate(Request $request, Report $report)
    {
        $data = $request->validate(['note' => ['required', 'string', 'max:1000']]);
        ReportUpdate::create([
            'report_id' => $report->id,
            'user_id' => $request->user()->id,
            'label' => 'Update added',
            'note' => $data['note'],
            'state' => 'done',
        ]);
        return response()->json($report->fresh('updates'));
    }

    public function updateStatus(Request $request, Report $report)
    {
        $data = $request->validate(['status' => ['required', 'in:Pending,In progress,Resolved']]);
        $report->update(['status' => $data['status']]);
        ReportUpdate::create([
            'report_id' => $report->id,
            'user_id' => $request->user()->id,
            'label' => "Status changed to {$data['status']}",
            'state' => $data['status'] === 'Resolved' ? 'done' : 'active',
        ]);
        return response()->json($report->fresh('updates'));
    }
}
