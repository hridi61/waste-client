# WasteHub: Smart Waste Collection & Recycling Platform

## Links
- Live site: https://waste-client-phi.vercel.app
- API: https://waste-server.onrender.com (free server, first request may take about a minute)
- Frontend repo: https://github.com/hridi61/waste-client
- Backend repo: https://github.com/hridi61/waste-server

## Demo Accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@wastehub.com | Admin@12345 |
| Operator | operator@wastehub.com | Operator@12345 |
| Customer | customer@wastehub.com | Customer@12345 |

## Features
- Role-based access (admin, operator, customer) with JWT
- Admin: categories, areas, operators, request approval, charts
- Customer: pickup request, tracking, Stripe payment (test mode)
- Operator: scheduling, collection, recycling processing
- AI recycling assistant (Gemini)

Test card: 4242 4242 4242 4242, any future date, any CVC.

## Tech Stack
Next.js, TypeScript, Tailwind, Better Auth, Express, MongoDB, Cloudinary, Stripe

## Run Locally
1. Clone both repos and run `npm install` in each.
2. Copy `.env.example` to `.env.local` (client) and `.env` (server), then fill in the values.
3. Run `npm run dev` in both.