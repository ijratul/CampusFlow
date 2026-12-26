<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Roles
        $studentRoleId = DB::table('roles')->insertGetId(['name' => 'Student', 'slug' => 'student', 'created_at' => now(), 'updated_at' => now()]);
        $teacherRoleId = DB::table('roles')->insertGetId(['name' => 'Teacher', 'slug' => 'teacher', 'created_at' => now(), 'updated_at' => now()]);
        $adminRoleId   = DB::table('roles')->insertGetId(['name' => 'Admin',   'slug' => 'admin',   'created_at' => now(), 'updated_at' => now()]);

        // Users
        $tanvirId = DB::table('users')->insertGetId([
            'role_id' => $studentRoleId,
            'name' => 'Tanvir Ahmed',
            'email' => 'tanvir.ahmed@vu.edu.bd',
            'password' => Hash::make('campus123'),
            'avatar_url' => '/assets/images/avatar_tanvir.jpg',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('student_profiles')->insert([
            'user_id' => $tanvirId,
            'student_id' => '211-115-042',
            'department' => 'CSE',
            'campus' => 'Rajshahi',
            'university' => 'Varendra University',
            'phone' => '+880 1711-004218',
            'notification_preferences' => json_encode([
                'campus_events' => true,
                'report_updates' => true,
                'lost_found_matches' => true,
                'campus_notices' => true,
                'nearby_reports' => false,
            ]),
            'location_sharing_ask' => true,
            'emergency_contacts' => json_encode(['Campus Security Desk (Ext. 101)']),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $teacherId = DB::table('users')->insertGetId([
            'role_id' => $teacherRoleId,
            'name' => 'Dr. Mahmudul Hasan',
            'email' => 'mahmudul.hasan@vu.edu.bd',
            'password' => Hash::make('campus123'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('student_profiles')->insert([
            'user_id' => $teacherId,
            'student_id' => 'FAC-CSE-014',
            'department' => 'CSE',
            'campus' => 'Rajshahi',
            'university' => 'Varendra University',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $adminId = DB::table('users')->insertGetId([
            'role_id' => $adminRoleId,
            'name' => 'Farhana Rahman',
            'email' => 'admin@vu.edu.bd',
            'password' => Hash::make('campus123'),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        DB::table('student_profiles')->insert([
            'user_id' => $adminId,
            'student_id' => 'ADM-VU-001',
            'department' => 'Administration',
            'campus' => 'Rajshahi',
            'university' => 'Varendra University',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        // Locations
        $locs = [
            ['Central Library', 'central-library', 'LIB-01', 'Two-floor reading hall and lending desk.', '/assets/images/item_backpack.jpg'],
            ['CSE Building', 'cse-building', 'CSE-02', 'CSE lecture rooms and Lab 302.', '/assets/images/item_earbuds.jpg'],
            ['Cafeteria', 'cafeteria', 'CAF-01', 'Student dining hall near main plaza.', '/assets/images/item_bottle.jpg'],
            ['Exam Hall 1', 'exam-hall-1', 'EXH-01', 'Primary exam hall, Academic Building 1.', '/assets/images/item_calculator.jpg'],
            ['Main Auditorium', 'main-auditorium', 'AUD-01', '450-seat auditorium for seminars.', '/assets/images/item_keys.jpg'],
            ['Central Field', 'central-field', 'FLD-01', 'Sports ground and open-air venue.', '/assets/images/item_eyeglasses.jpg'],
        ];
        foreach ($locs as [$name, $slug, $code, $desc, $img]) {
            DB::table('campus_locations')->insert([
                'name' => $name,
                'slug' => $slug,
                'building_code' => $code,
                'description' => $desc,
                'sample_image_url' => $img,
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }

        // Events
        DB::table('events')->insert([
            [
                'title' => 'VU Music Fest 2026',
                'category' => 'Music',
                'event_date' => '2026-12-26',
                'time_start' => '4:00 PM',
                'time_range' => '4:00 PM – 8:00 PM',
                'entry_opens' => '3:45 PM',
                'venue' => 'Central Field',
                'organizer' => 'VU Music Club',
                'about' => 'Catch live sets by student bands and a closing performance from the VU Music Club.',
                'program' => json_encode([['step' => '01', 'title' => 'Opening acts'], ['step' => '02', 'title' => 'Student bands'], ['step' => '03', 'title' => 'VU Music Club finale']]),
                'image_url' => '/assets/images/event_music_fest.jpg',
                'is_live' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'AI & Robotics Workshop',
                'category' => 'Workshop',
                'event_date' => '2026-12-27',
                'time_start' => '10:00 AM',
                'time_range' => '10:00 AM – 12:30 PM',
                'entry_opens' => '9:45 AM',
                'venue' => 'CSE Lab 302',
                'organizer' => 'VU Robotics Club',
                'about' => 'Build a sensor-guided robot in small teams. Bring your laptop.',
                'program' => json_encode([['step' => '01', 'title' => 'Meet the mentors'], ['step' => '02', 'title' => 'Hands-on robot build'], ['step' => '03', 'title' => 'Team demos']]),
                'image_url' => '/assets/images/event_robotics.jpg',
                'is_live' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Career Talk: Life After Graduation',
                'category' => 'Seminar',
                'event_date' => '2026-12-28',
                'time_start' => '2:30 PM',
                'time_range' => '2:30 PM – 4:00 PM',
                'entry_opens' => '2:15 PM',
                'venue' => 'Main Auditorium',
                'organizer' => 'Career Services',
                'about' => 'Practical discussion about internships, interviews, and career paths.',
                'program' => json_encode([['step' => '01', 'title' => 'Alumni introductions'], ['step' => '02', 'title' => 'First job stories'], ['step' => '03', 'title' => 'Audience Q&A']]),
                'image_url' => '/assets/images/event_career_talk.jpg',
                'is_live' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'title' => 'Interdepartmental Football Cup',
                'category' => 'Sports',
                'event_date' => '2026-12-30',
                'time_start' => '3:00 PM',
                'time_range' => '3:00 PM – 5:30 PM',
                'entry_opens' => '2:45 PM',
                'venue' => 'Central Field',
                'organizer' => 'VU Sports Club',
                'about' => 'Cheer for your department at the interdepartmental final.',
                'program' => json_encode([['step' => '01', 'title' => 'Team warm-up'], ['step' => '02', 'title' => 'Final match'], ['step' => '03', 'title' => 'Trophy presentation']]),
                'image_url' => '/assets/images/event_football.jpg',
                'is_live' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);

        // Laboratory Equipment
        DB::table('laboratory_equipment')->insert([
            ['code' => 'LAB-ARD-01', 'name' => 'Arduino Uno R3 Starter Kit', 'lab_room' => 'CSE Lab 302', 'category' => 'Microcontrollers', 'total_qty' => 18, 'available_qty' => 12, 'condition' => 'Excellent', 'description' => 'UNO board with breadboard, jumpers, and sensors.', 'supervisor' => 'Dr. Mahmudul Hasan', 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'LAB-OSC-04', 'name' => 'Digital Storage Oscilloscope (100 MHz)', 'lab_room' => 'Electronics Lab', 'category' => 'Measurement', 'total_qty' => 6, 'available_qty' => 3, 'condition' => 'Good', 'description' => 'Dual-channel benchtop oscilloscope.', 'supervisor' => 'Engr. Sajid Hossain', 'created_at' => now(), 'updated_at' => now()],
            ['code' => 'LAB-RPI-02', 'name' => 'Raspberry Pi 5 Developer Kit', 'lab_room' => 'AI & Robotics Lab', 'category' => 'Computing', 'total_qty' => 10, 'available_qty' => 4, 'condition' => 'Excellent', 'description' => '8GB kit with active cooler and PSU.', 'supervisor' => 'Dr. Mahmudul Hasan', 'created_at' => now(), 'updated_at' => now()],
        ]);

        // Notices
        DB::table('notices')->insert([
            ['title' => 'Extended library hours', 'subtitle' => 'More study time during exams', 'source' => 'Central Library', 'body' => 'The Central Library will stay open until 10:00 PM from 27 to 31 December.', 'schedule_title' => '27–31 December 2026', 'schedule_detail' => '8:00 AM – 10:00 PM · Central Library', 'footnote' => 'Bring your student ID. Book lending closes at 8:00 PM.', 'published_by' => $adminId, 'created_at' => now(), 'updated_at' => now()],
            ['title' => 'North gate maintenance', 'subtitle' => 'Use the main gate on Sunday', 'source' => 'Campus Office', 'body' => 'The north gate will close for maintenance on 27 December from 8:00 AM to 2:00 PM.', 'schedule_title' => '27 December 2026', 'schedule_detail' => '8:00 AM – 2:00 PM · North gate', 'footnote' => 'The shuttle pick-up point will move to the main gate.', 'published_by' => $adminId, 'created_at' => now(), 'updated_at' => now()],
        ]);
    }
}
