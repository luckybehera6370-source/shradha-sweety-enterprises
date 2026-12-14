# M/S Shradha and Sweety Enterprises

A React/Vite and Express/MongoDB starter for a local water purifier and home service business. The site focuses on Aquaguard purifier enquiries and service requests, with AC service enquiries as a secondary offering.

## What is implemented

- Responsive public site, product catalogue and details, text search/filtering, local-storage cart and order-request checkout.
- Water purifier and AC service request forms, reference lookups, contact enquiries and customer feedback submissions.
- Reviews stay private until an administrator approves them.
- Admin login using a bcrypt-hashed password, JWT in an HTTP-only cookie, dashboard counts, product CRUD/archive, booking/order status management, enquiry viewing and review moderation.
- Public product prices/specifications are optional; sample catalogue records are explicitly marked demonstrations and contain no invented model specifications or prices.
- MongoDB-backed REST APIs, Helmet headers, CORS allow-list, JSON payload limits, request rate limiting, input bounds, and server-side validation.

Order checkout is a request, not a payment flow or confirmed sale. It accepts only products an administrator has explicitly configured as purchasable and in stock. No online payment integration, customer accounts, automatic email/WhatsApp notification, image upload, staff/offer/content CMS, verified map pin, or reviewed company photographs are configured. Add those integrations only when business details, credentials and assets are available.

## Requirements

- Node.js 20 or later and npm
- MongoDB locally or a MongoDB Atlas URI

## Install and configure

From this project directory:

```powershell
npm install
npm install --prefix server
npm install --prefix client
Copy-Item server\.env.example server\.env
```

Edit `server\.env` and set `MONGODB_URI`, `CLIENT_ORIGIN`, and a cryptographically random `JWT_SECRET` (at least 32 random bytes). Do not commit `.env`.

If the frontend and API are deployed on different sites, configure HTTPS, `COOKIE_SECURE=true`, and `COOKIE_SAME_SITE=none`; set `CLIENT_ORIGIN` to the exact frontend origin. Prefer deploying them under the same site where possible.

## Local development

Start MongoDB, then run:

```powershell
npm run dev
```

- Frontend: http://localhost:5173
- API health: http://localhost:5000/api/health
- Administrator: http://localhost:5173/admin

The API reads `server/.env`. The frontend defaults to `http://localhost:5000/api`; set `VITE_API_URL` in `client/.env` if the API is hosted elsewhere.

To populate explicitly labeled, non-purchasable demonstration products:

```powershell
npm run seed
```

To create the first administrator, run in PowerShell, replacing the sample values with your own. The password must be unique and at least 14 characters; no default account or public sign-up exists.

```powershell
$env:ADMIN_EMAIL = "admin@example.com"
$env:ADMIN_PASSWORD = "use-a-unique-password-of-at-least-14-characters"
npm run create-admin
Remove-Item Env:ADMIN_EMAIL
Remove-Item Env:ADMIN_PASSWORD
```

Environment variables may be stored in shell history on some systems. Prefer a password manager/secret manager for production and avoid sharing credentials.

## API overview

Base path: `/api`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | Readiness probe |
| POST | `/auth/login` | Public, rate-limited | Admin sign-in; sets HTTP-only cookie |
| POST | `/auth/logout` | Public | Clear admin cookie |
| GET | `/auth/me` | Admin | Current administrator |
| GET | `/products` | Public | Active catalogue |
| GET | `/products/:id` | Public | Active product details |
| POST | `/orders` | Public | Submit an order request for explicitly purchasable stock |
| GET | `/orders/track/:reference` | Public | Look up order status |
| POST | `/bookings` | Public | Submit purifier or AC service request |
| GET | `/bookings/track/:reference` | Public | Look up booking status |
| POST | `/reviews` | Public | Submit feedback for moderation |
| GET | `/reviews` | Public | List approved feedback only |
| POST | `/enquiries` | Public | Submit a contact enquiry |
| GET | `/admin/dashboard` | Admin | Summary counts |
| GET/POST | `/admin/products` | Admin | List/create products |
| PUT/DELETE | `/admin/products/:id` | Admin | Edit/archive a product |
| GET | `/admin/bookings`, `/admin/orders`, `/admin/reviews`, `/admin/enquiries` | Admin | Review submitted records |
| PATCH | `/admin/bookings/:id/status`, `/admin/orders/:id/status` | Admin | Update workflow status |
| PATCH | `/admin/reviews/:id/moderate` | Admin | Approve/reject a review |

Public booking and order lookups return only status and limited reference details. The API does not claim that external messages have been sent.

## Smoke test

1. Start MongoDB and the local dev servers.
2. Submit a service request from `/book`; note its reference and try `/track`.
3. Add a review; verify it does not appear publicly until approved in `/admin`.
4. Create the administrator using the secure setup above and sign into `/admin`.
5. Add a product using verified business information. Leave it enquiry-only until actual stock, price and fulfilment have been confirmed.
6. If you explicitly enable purchase, test checkout and its reference lookup. Confirm stock changes and order status in the administrator area.
7. Build the frontend with `npm run build`.

## Deployment

1. Provision MongoDB Atlas, create a database user with least privilege, restrict network access, and keep its URI in the backend secret store.
2. Deploy `server/` to a Node.js host using `npm install` and `npm start`. Configure `MONGODB_URI`, a strong unique `JWT_SECRET`, `CLIENT_ORIGIN`, `COOKIE_SECURE=true`, and normally `COOKIE_SAME_SITE=none` if frontend/API are cross-site. Run the create-admin command once from a secure operator environment.
3. Deploy `client/` to a static React host with build command `npm run build`, output directory `dist`, and `VITE_API_URL` set to the deployed API `/api` URL. Configure SPA history fallback to `index.html`.
4. Use HTTPS, an exact CORS origin, monitored backups, dependency updates, and a process manager/host health checks. Do not expose database or JWT secrets in `VITE_*` variables.
5. Set the final canonical domain, sitemap and page-specific metadata before launch. Configure a map only after confirming the business address and coordinates.

The included `robots.txt` blocks the admin path. This does not replace authentication. Only verified company images, approved product details, business hours, service areas, and policies should be added before launch. The brief's three company image files were not present in the provided workspace, so no stock photo is represented as business premises or staff.

