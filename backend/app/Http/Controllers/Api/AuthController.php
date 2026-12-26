<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\StudentProfile;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:6'],
            'student_id' => ['required', 'string', 'max:50', 'unique:student_profiles,student_id'],
            'department' => ['required', 'string', 'max:80'],
            'role' => ['sometimes', 'in:student,teacher,admin'],
        ]);

        // Self-registration defaults to student unless assigned by an admin
        $role = Role::where('slug', 'student')->firstOrFail();

        $user = User::create([
            'role_id' => $role->id,
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);

        StudentProfile::create([
            'user_id' => $user->id,
            'student_id' => $data['student_id'],
            'department' => $data['department'],
            'notification_preferences' => [
                'campus_events' => true,
                'report_updates' => true,
                'lost_found_matches' => true,
                'campus_notices' => true,
                'nearby_reports' => false,
            ],
        ]);

        $token = $user->createToken('campusflow-spa')->plainTextToken;

        return response()->json([
            'user' => $this->formatUser($user->load('role', 'profile')),
            'token' => $token,
        ], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::with(['role', 'profile'])->where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }

        $token = $user->createToken('campusflow-spa')->plainTextToken;

        return response()->json([
            'user' => $this->formatUser($user),
            'token' => $token,
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();
        return response()->json(['message' => 'Signed out successfully.']);
    }

    public function me(Request $request)
    {
        return response()->json($this->formatUser($request->user()->load('role', 'profile')));
    }

    public function updateProfile(Request $request)
    {
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'department' => ['sometimes', 'string', 'max:80'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:40'],
            'notification_preferences' => ['sometimes', 'array'],
            'location_sharing_ask' => ['sometimes', 'boolean'],
        ]);

        $user = $request->user();
        if (isset($data['name'])) {
            $user->update(['name' => $data['name']]);
        }

        $user->profile()->updateOrCreate(
            ['user_id' => $user->id],
            collect($data)->only(['department', 'phone', 'notification_preferences', 'location_sharing_ask'])->toArray()
        );

        return response()->json($this->formatUser($user->fresh()->load('role', 'profile')));
    }

    private function formatUser(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role?->slug ?? 'student',
            'avatar_url' => $user->avatar_url ?: '/assets/images/avatar_tanvir.jpg',
            'student_id' => $user->profile?->student_id ?? '',
            'department' => $user->profile?->department ?? 'CSE',
            'campus' => $user->profile?->campus ?? 'Rajshahi',
            'university' => $user->profile?->university ?? 'Varendra University',
            'phone' => $user->profile?->phone,
            'notification_preferences' => $user->profile?->notification_preferences ?? [],
            'location_sharing_ask' => (bool) ($user->profile?->location_sharing_ask ?? true),
            'emergency_contacts' => $user->profile?->emergency_contacts ?? [],
        ];
    }
}
