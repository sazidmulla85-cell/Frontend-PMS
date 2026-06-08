# Frontend PMS

Angular 18 frontend for a hotel property management system.

## Current product scope

The frontend currently contains the following PMS modules:

- `login/register` scaffold
- `dashboard`
- `stay view`
- `rooms`
- `reservations`
- `audit logs`
- `settings`

The latest frontend work in this repo includes:

- a role-aware login flow with demo accounts for `super admin` and `hotel owner`
- a new `Super Admin` workspace with overview, property portfolio, owner onboarding, and platform activity screens
- a live owner `Dashboard` screen wired to the Spring Boot backend dashboard API
- live owner `Stay View`, `Rooms`, `Reservation List`, `Reservation Detail`, and `Create Reservation` flows wired to the Spring Boot backend
- reservation create flow that loads real room inventory and posts to backend reservation APIs
- mock super-admin data shaped around the Spring Boot backend DTOs so the admin UI can later switch to real APIs cleanly

## Frontend status

The owner workspace is now backed by the Spring Boot APIs for login, dashboard, stay view, rooms, and reservations. The remaining major mock area is the super-admin portfolio UI.

The frontend now also stores the JWT returned by backend login and attaches it automatically to protected API calls.

Recommended frontend integration order:

1. `POST /api/auth/login`
2. `GET /api/admin/overview`
3. `POST /api/admin/properties`
4. `GET /api/properties`
5. `GET /api/properties/{propertyId}/dashboard`
6. `GET /api/properties/{propertyId}/stay-view`
7. `GET /api/properties/{propertyId}/rooms`
8. `GET /api/properties/{propertyId}/reservations`
9. `POST /api/properties/{propertyId}/reservations`
10. `GET /api/properties/{propertyId}/audit-logs`

## Demo accounts

Use these local frontend credentials right now:

- `superadmin@pms.local` or `9999999999` / `superadmin123`
- `owner@hoteldwarika.local` or `8888888888` / `owner123`

Additional seeded hotel-owner credentials are listed in:

- `../properties.md`

For the owner dashboard API integration, start the backend first:

```bash
cd ../Backend-PMS
./mvnw spring-boot:run
```

The Angular app uses runtime config for the backend API:

- local fallback during development: `http://<current-host>:8080/api`
- deployed default behind Nginx: `/api`

Once the backend is running, log in as a hotel owner and use:

- `/dashboard`
- `/stay-view`
- `/rooms`
- `/reservations`

The super-admin login opens a platform-level command center where you can:

- onboard hotel owners and their properties
- define subscribed room counts for billing
- blueprint room types and room numbers
- review live property portfolio health
- inspect platform activity and rollout coverage across dashboard, stay view, rooms, reservations, and audit logs

## Development

Install dependencies:

```bash
npm install
```

Run the Angular dev server:

```bash
npm start
```

By default the app runs on port `4200` on the current machine.

## Production deployment

The frontend is now deployment-ready with:

- a Dockerfile
- Nginx static hosting
- Nginx `/api` proxying to the backend
- runtime-generated `runtime-config.js`

Production deployment files live at the project root:

- `../docker-compose.prod.yml`
- `../.env.production.example`
- `../DEPLOYMENT.md`

This means the same Angular build can be deployed without hardcoding the backend hostname in source.

## Backend pairing

The Spring Boot backend is designed around a multi-tenant PMS model:

- platform `super admin`
- hotel `owner`
- `property`
- `room types`
- `rooms`
- `guests`
- `reservations`
- `reservation room assignments`
- `payments`
- `audit logs`

Once API integration begins, the frontend should treat `propertyId` as the primary tenant key for dashboard, stay view, rooms, reservations, and audit logs.
