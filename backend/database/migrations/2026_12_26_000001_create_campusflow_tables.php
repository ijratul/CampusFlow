<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name', 50);
            $table->string('slug', 50)->unique();
            $table->timestamps();
        });

        Schema::create('users', function (Blueprint $table) {
            $table->id();
            $table->foreignId('role_id')->constrained('roles')->restrictOnDelete();
            $table->string('name', 120);
            $table->string('email', 160)->unique();
            $table->string('password');
            $table->string('avatar_url')->nullable();
            $table->rememberToken();
            $table->timestamps();
        });

        Schema::create('student_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained('users')->cascadeOnDelete();
            $table->string('student_id', 50)->unique();
            $table->string('department', 80)->default('CSE');
            $table->string('campus', 80)->default('Rajshahi');
            $table->string('university', 120)->default('Varendra University');
            $table->string('phone', 40)->nullable();
            $table->json('notification_preferences')->nullable();
            $table->boolean('location_sharing_ask')->default(true);
            $table->json('emergency_contacts')->nullable();
            $table->timestamps();
        });

        Schema::create('campus_locations', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100)->unique();
            $table->string('slug', 100)->unique();
            $table->string('building_code', 30);
            $table->text('description')->nullable();
            $table->string('floor_info', 80)->nullable();
            $table->string('open_hours', 100)->nullable();
            $table->string('sample_image_url')->nullable();
            $table->timestamps();
        });

        Schema::create('lost_found_items', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('location_id')->constrained('campus_locations')->restrictOnDelete();
            $table->enum('type', ['lost', 'found'])->index();
            $table->enum('status', ['open', 'pending_review', 'returned'])->default('open')->index();
            $table->string('title', 160);
            $table->text('description');
            $table->string('image_url')->nullable();
            $table->string('posted_label', 80)->nullable();
            $table->timestamp('returned_at')->nullable();
            $table->timestamps();
        });

        Schema::create('item_claims', function (Blueprint $table) {
            $table->id();
            $table->foreignId('item_id')->constrained('lost_found_items')->cascadeOnDelete();
            $table->foreignId('claimant_id')->constrained('users')->cascadeOnDelete();
            $table->text('details');
            $table->enum('status', ['pending_review', 'approved', 'rejected'])->default('pending_review')->index();
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('reports', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 32)->unique();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('is_anonymous')->default(false);
            $table->enum('category', ['Classroom', 'Laboratory', 'Security', 'Facilities'])->index();
            $table->string('issue_type', 100);
            $table->string('title', 160);
            $table->text('description');
            $table->string('location', 160);
            $table->string('date_time_label', 80)->nullable();
            $table->enum('status', ['Pending', 'In progress', 'Resolved'])->default('Pending')->index();
            $table->json('attachments')->nullable();
            $table->timestamps();
        });

        Schema::create('report_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('report_id')->constrained('reports')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('label', 120);
            $table->text('note')->nullable();
            $table->enum('state', ['done', 'active', 'pending'])->default('done');
            $table->timestamps();
        });

        Schema::create('laboratory_equipment', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('name', 160);
            $table->string('lab_room', 100);
            $table->string('category', 80);
            $table->unsignedInteger('total_qty')->default(1);
            $table->unsignedInteger('available_qty')->default(1);
            $table->enum('condition', ['Excellent', 'Good', 'Maintenance'])->default('Excellent');
            $table->text('description')->nullable();
            $table->string('supervisor', 120)->nullable();
            $table->timestamps();
        });

        Schema::create('equipment_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('equipment_id')->constrained('laboratory_equipment')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->unsignedInteger('quantity')->default(1);
            $table->text('purpose');
            $table->date('pickup_date');
            $table->date('return_date');
            $table->enum('status', ['Pending', 'Approved', 'Returned', 'Rejected'])->default('Pending')->index();
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('emergency_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('location', 180);
            $table->boolean('share_live_location')->default(false);
            $table->enum('status', ['Dispatched', 'Acknowledged', 'Resolved'])->default('Dispatched')->index();
            $table->timestamps();
        });

        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->enum('category', ['Music', 'Workshop', 'Seminar', 'Sports'])->index();
            $table->date('event_date')->index();
            $table->string('time_start', 30);
            $table->string('time_range', 60);
            $table->string('entry_opens', 30);
            $table->string('venue', 120);
            $table->string('organizer', 120);
            $table->string('admission', 80)->default('Free for students');
            $table->string('entry_note', 120)->default('Show your student ID');
            $table->text('about');
            $table->json('program')->nullable();
            $table->string('image_url')->nullable();
            $table->boolean('is_live')->default(false);
            $table->timestamps();
        });

        Schema::create('event_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('pass_code', 32)->unique();
            $table->timestamps();
            $table->unique(['event_id', 'user_id']);
        });

        Schema::create('event_bookmarks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->timestamps();
            $table->unique(['event_id', 'user_id']);
        });

        Schema::create('notices', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('subtitle', 180)->nullable();
            $table->string('source', 120);
            $table->text('body');
            $table->string('schedule_title', 120)->nullable();
            $table->string('schedule_detail', 160)->nullable();
            $table->string('footnote', 200)->nullable();
            $table->foreignId('published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });

        Schema::create('notifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->string('title', 160);
            $table->string('subtitle', 200);
            $table->enum('icon', ['report', 'event', 'notice', 'lost_found'])->default('notice');
            $table->string('link_to', 180)->default('/');
            $table->boolean('is_read')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifications');
        Schema::dropIfExists('notices');
        Schema::dropIfExists('event_bookmarks');
        Schema::dropIfExists('event_registrations');
        Schema::dropIfExists('events');
        Schema::dropIfExists('emergency_requests');
        Schema::dropIfExists('equipment_requests');
        Schema::dropIfExists('laboratory_equipment');
        Schema::dropIfExists('report_updates');
        Schema::dropIfExists('reports');
        Schema::dropIfExists('item_claims');
        Schema::dropIfExists('lost_found_items');
        Schema::dropIfExists('campus_locations');
        Schema::dropIfExists('student_profiles');
        Schema::dropIfExists('users');
        Schema::dropIfExists('roles');
    }
};
