# CampusFlow — PHP Laravel + Sanctum + MySQL Backend

Complete RESTful API backend for the **CampusFlow** university campus management platform.

## Tech Stack
- **PHP 8.2+**
- **Laravel 11**
- **Laravel Sanctum 4** (Token & SPA authentication + Role-Based Access Control)
- **MySQL 8.0+**

## Setup Instructions

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
# Create MySQL database named `campusflow`, then run:
php artisan migrate --seed
php artisan serve --port=8000
```

## Connect the React Frontend
In the project root `.env`:
```env
VITE_API_MODE=laravel
VITE_API_BASE_URL=http://localhost:8000/api
```

## Seeded Accounts (password: `campus123`)
- **Student:** `tanvir.ahmed@vu.edu.bd`
- **Teacher:** `mahmudul.hasan@vu.edu.bd`
- **Admin:** `admin@vu.edu.bd`

## Normalized MySQL Tables
1. `roles`
2. `users`
3. `student_profiles`
4. `campus_locations`
5. `lost_found_items`
6. `item_claims`
7. `reports`
8. `report_updates`
9. `laboratory_equipment`
10. `equipment_requests`
11. `emergency_requests`
12. `events`
13. `event_registrations`
14. `event_bookmarks`
15. `notices`
16. `notifications`
17. `personal_access_tokens` (Sanctum)
