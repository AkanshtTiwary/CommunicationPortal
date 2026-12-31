# Parent–teacher communication portal

Teachers post updates and schedule meetings. Parents can confirm meetings and exchange messages with teachers. Administrators manage users, students and assignments.

The React frontend uses Vite to forward `/api` to Laravel on port 8000. Sanctum authenticates requests and role middleware separates parent, teacher and administrator actions.

## Local setup

Use PHP 8.3+, SQLite, Composer and Node.js 22.12+. In one terminal from the repository root run

```sh
cd backend
composer install
cp -n .env.example .env
php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed
php artisan serve
```

In another terminal from the root, run `cd frontend && npm ci && npm run dev`. Open [localhost:5173](http://localhost:5173). The login page lists demo accounts created by the [seeder](backend/database/seeders/DatabaseSeeder.php). Only seed a disposable local database.

## [API routes](backend/routes/api.php)

Sign in with `POST /api/login`. Authenticated routes include `GET /api/dashboard`, `GET /api/conversations`, `POST /api/messages` and `GET /api/meetings`. Teachers create meetings with `POST /api/meetings`.
