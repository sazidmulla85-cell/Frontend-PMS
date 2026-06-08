# Frontend PMS Handoff

Date: 14 April 2026

## What this file is for

This file captures the frontend work completed so far in the Angular PMS application so future sessions can quickly understand the current state of the project.

## Frontend stack

- Angular
- modular feature-based structure
- role-aware login flow
- owner PMS workspace
- super admin workspace
- Spring Boot backend integration through HTTP APIs

## Major frontend work completed

### Authentication and app shell

- implemented login flow against backend `POST /api/auth/login`
- added role-aware session handling in frontend
- supports `super_admin` and `hotel_owner`
- owner users land in PMS workspace
- super admin users land in super admin workspace
- current session is stored locally

### Super admin module

- created super admin workspace UI
- added overview screen
- added properties screen
- added onboarding screen
- added platform activity screen
- this area is still mostly frontend-driven UI and is not yet fully wired to backend APIs

### Owner dashboard

- integrated owner dashboard with backend API
- dashboard loads real property summary data
- shows room/inventory/arrival/departure style PMS data

### Stay view

- implemented stay view as a calendar-style board
- left side shows rooms grouped by room type
- top row shows calendar dates
- booking bars render across date columns
- added previous/next date controls
- added date picker support
- added `+` button to create reservation directly from stay view date context
- improved visual design of the stay view workspace
- made the stay view grid cleaner and more professional
- made top calendar header sticky while room rows scroll
- filtered out empty/non-display booking blocks
- fixed uneven row-height issue so booked rows and empty rows align consistently

### Rooms view

- connected rooms module to backend
- rooms view is date-aware now
- date navigation works from the rooms screen
- room state is resolved for selected business date
- supported states:
  - assigned
  - checked-in
  - checking out
  - maintenance
  - out of order
  - available
- room cards now show:
  - room number
  - state badge
  - housekeeping status
  - active guest name when applicable
  - reservation number when applicable
  - check-in/check-out dates when applicable
- fixed issue where guest names were still visible after selected date moved beyond the valid stay window
- rooms view now uses both room inventory data and stay view data to determine correct per-date occupancy

### Reservations

- integrated reservation list with backend
- integrated reservation detail screen with backend
- integrated create reservation flow with backend
- reservation creation loads real room inventory
- reservation creation supports stay-view handoff through query params
- reservation list supports filtering on frontend side after backend load

### Audit logs

- replaced placeholder audit logs screen
- integrated audit logs with backend API
- added professional table UI
- added filters for:
  - search
  - module
  - action
- shows operational history for PMS actions

## Important frontend/backend integration status

### Fully integrated owner modules

- login
- dashboard
- stay view
- rooms
- reservations
- audit logs

### Partially integrated / still mock-heavy

- super admin workspace UI

## Important frontend behaviors now working

- login as seeded property owners
- switch property-specific data by logged in owner
- stay view loads booking timeline from backend
- rooms view changes correctly when date changes
- reservation creation posts to backend
- reservation details load from backend
- audit logs load from backend

## Known implementation approach

- frontend uses `propertyId` from logged-in session as the tenant key
- Angular services call backend using `APP_CONFIG.apiBaseUrl`
- backend base URL currently expected:
  - `http://localhost:8080/api`

## Seeded accounts used in frontend testing

- Super Admin
  - `superadmin@pms.local`
  - `9999999999`
  - password: `superadmin123`

- Hotel Dwarika owner
  - `owner@hoteldwarika.local`
  - `8888888888`
  - password: `owner123`

- The White House owner
  - `rhea@whitehousehotel.local`
  - `9000011122`
  - password: `whitehouse123`

- Lakeside Suites owner
  - `aman@lakesidesuites.local`
  - `9011122233`
  - password: `lakeside123`

## Current UI focus completed recently

- stay view made more professional visually
- stay view grid refined
- sticky stay view calendar header
- stay view row-height consistency fix
- rooms view date logic fix
- rooms view stale guest name fix
- audit logs professional PMS-style screen

## Suggested next steps

- wire super admin frontend screens to real backend APIs
- add property switching if one user gets access to multiple properties later
- add security later with JWT and Spring Security
- move from demo credentials and mock admin data toward production auth flows
- continue PMS improvements for reports, billing, folio, and housekeeping

## Reservation lifecycle update added on 14 April

- reservation detail screen now supports operational actions:
  - check in
  - check out
  - cancel booking
  - mark no-show
  - add payment
- reservation detail now shows:
  - paid amount
  - remaining balance
  - payment history from backend
- these actions call the backend directly and refresh the reservation detail state after each change
- frontend currently drives lifecycle actions from reservation detail first
- rooms view, stay view, dashboard, and audit logs can now reflect those backend status changes after refresh

## Frontend lifecycle implementation notes

- current logged-in owner phone is passed to backend as the acting user for reservation actions
- payment form currently supports:
  - cash
  - card
  - upi
  - bank transfer
  - advance
  - postpaid
- security is still intentionally deferred, so these lifecycle actions are not JWT-protected yet

## Dashboard analytics update added on 14 April

- dashboard now shows a broader PMS command center view with:
  - occupancy
  - ADR today
  - RevPAR today
  - revenue today
  - monthly revenue
  - available rooms
  - in-house guests
  - arrivals today
  - departures today
  - due in
  - due out
  - room status breakdown
  - unpaid reservations
  - recent activity
- dashboard now includes simple visual trend blocks for:
  - arrival graph
  - occupancy outlook
- frontend dashboard now reads the expanded backend dashboard response instead of only basic counts

## Super admin platform expansion added on 17 April

- super admin now has real backend-driven platform workspaces for:
  - plans
  - billing ledger
  - reports
  - support
- billing screen now supports:
  - invoice history
  - create invoice
  - record invoice payment
  - renew
  - suspend
  - reactivate
- support workspace now covers:
  - onboarding completeness
  - owner last login visibility
  - CRM stage
  - account manager
  - support notes
  - commercial notes
  - legal and billing profile fields
  - feature entitlements
  - communication logging
  - recent audit trail
  - recent platform invoices
- plan management now supports:
  - room limits
  - base pricing
  - per-room pricing
  - active/inactive state
  - module entitlement editing
- reports screen now shows platform-level:
  - total properties
  - MRR
  - collections this month
  - outstanding invoices
  - pending / partial / paid invoices
  - CRM breakdown
  - plan breakdown
  - no recent login count
