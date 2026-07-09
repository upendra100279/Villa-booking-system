# Royal Villa — Residence Management System

A villa rental & booking platform with a .NET backend and a React frontend.

```
RoyalVilla.DTO/        Shared DTOs used by the API
RoyalVilla_API/        ASP.NET Core Web API — villas, amenities, bookings, auth (JWT)
RoyalVillaWeb/         ASP.NET Core MVC app — now also acts as the BFF (see below),
                       and hosts the built React app in production
royalvilla-frontend/   React SPA (Vite) — the actual user-facing frontend
```

## Architecture: why there's a "BFF" in the middle

The React app **never holds the JWT**. Instead:

1. React calls `POST /bff/auth/login` (on `RoyalVillaWeb`) with email/password.
2. `RoyalVillaWeb` forwards that to `RoyalVilla_API`'s real `/api/auth/login`, gets a JWT back,
   and stores it in an **httpOnly, Secure cookie** on the browser. The JWT itself is never sent
   to client-side JS.
3. For any authenticated action (booking a villa, admin CRUD), React calls `RoyalVillaWeb`'s
   `/bff/...` endpoints. `RoyalVillaWeb` reads the JWT out of the cookie and attaches it as a
   `Bearer` token when calling the real API on the SPA's behalf.
4. Public, read-only calls (browsing villas, viewing amenities) skip the BFF and hit
   `RoyalVilla_API` directly — no auth needed, so no reason to proxy them.

This is the standard **Backend-for-Frontend** pattern — it avoids storing tokens in
`localStorage`, which is vulnerable to theft via XSS.

| Concern | Where it lives |
|---|---|
| Villas / amenities data, JWT issuing, business rules | `RoyalVilla_API` |
| Session cookie, auth proxying, serving the SPA in prod | `RoyalVillaWeb` (the BFF) |
| All UI | `royalvilla-frontend` (React) |

## What's new in this pass

- **Booking system** (didn't exist before): `Booking` model/DTOs, `BookingController` in the API
  (create / cancel / list-mine / list-all-for-admin, with overlap + occupancy checks), and full
  React UI for it (booking form on the villa page, "My Stays" ticket view, admin reservations table).
- **Full React frontend**: home, villa listing + search, villa detail + booking, login/register,
  my bookings, and an admin dashboard for villas/amenities/bookings.
- **BFF layer** in `RoyalVillaWeb`: `ApiProxyClient`, `BffAuthController`, `BffProxyController`.
- CORS enabled on the API for the SPA's dev origin.

## ⚠️ Before you run this

This was built in a sandbox with **no NuGet access**, so the C# additions (Booking feature +
BFF controllers) were written carefully but **not compiled or run**. Do a build first thing:

```bash
cd RoyalVilla_API && dotnet build
cd ../RoyalVillaWeb && dotnet build
```

Fix any small issues that turn up (most likely candidates: namespace mismatches, or the
`AutoMapper`/`AspNetCore.Authentication.JwtBearer` package versions in `RoyalVilla_API.csproj`
not matching what's already restored). The React app, by contrast, **was** built and verified
in the sandbox (`npm run build` succeeds).

## Database migration for the new `Bookings` table

A model was added (`RoyalVilla_API/Models/Booking.cs`) but **no migration was generated** —
do that on your machine, where `dotnet ef` has NuGet access:

```bash
cd RoyalVilla_API
dotnet ef migrations add AddBookingTable
dotnet ef database update
```

If `dotnet-ef` isn't installed: `dotnet tool install --global dotnet-ef` first.

## Running it locally (development)

You need three things running:

**1. The API** (port 7171):
```bash
cd RoyalVilla_API
dotnet run --launch-profile https
```

**2. The BFF / MVC host** (port 7272):
```bash
cd RoyalVillaWeb
dotnet run --launch-profile https
```

**3. The React dev server** (port 5173):
```bash
cd royalvilla-frontend
npm install
npm run dev
```
Then open **http://localhost:5173**. Vite's dev proxy (see `vite.config.js`) forwards
`/api/*` → the API and `/bff/*` → the BFF, so everything behaves as same-origin in the browser
and cookies work normally — no CORS headaches in dev.

> Note: in dev, the login cookie is set with `Secure = false` (see `BffAuthController`) since
> Vite serves over plain `http://localhost:5173`. In production it's `Secure = true`.

## Running it in production (single origin)

`RoyalVillaWeb/wwwroot` already contains a production build of the React app (copied in from
`royalvilla-frontend/dist`). Whenever you change the frontend, rebuild and re-copy:

```bash
cd royalvilla-frontend
npm run build
rm -rf ../RoyalVillaWeb/wwwroot/assets
cp -r dist/assets ../RoyalVillaWeb/wwwroot/
cp dist/index.html ../RoyalVillaWeb/wwwroot/index.html
```

Then just run `RoyalVilla_API` and `RoyalVillaWeb` — `RoyalVillaWeb` serves the SPA directly
at `/`, with API calls going out to `RoyalVilla_API` (set the real API URL in
`RoyalVillaWeb/appsettings.json` under `ApiSettings:BaseUrl`, and update CORS origins in
`RoyalVilla_API/Program.cs` to match your real domain).

Note: this replaces the old default Razor `Home/Index` page as the site's root — the React
app is now what's served at `/`. The original Razor views under `RoyalVillaWeb/Views` are
still in the project but no longer linked to from anywhere.

## Known issues worth fixing before real deployment

Carried over from the original review, still true:
- Passwords are stored **in plain text** — needs hashing (BCrypt or ASP.NET Identity).
- `JwtSettings:Secret` is a hardcoded placeholder committed in `appsettings.json` — move it to
  user-secrets/environment variables and rotate it.
- `AuthService.LoginAsync` has an unreachable second `return` statement.

## Feature map (frontend)

| Page | Route | Auth |
|---|---|---|
| Home | `/` | public |
| Villa list (search) | `/villas` | public |
| Villa detail + booking | `/villas/:id` | booking requires sign-in |
| Login / Register | `/login`, `/register` | public |
| My Stays | `/bookings` | signed-in |
| Admin: Villas / Amenities / Reservations | `/admin/*` | Admin role |
