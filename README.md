# IronForge Gym

A premium, full-stack gym/fitness center website with tactical dark aesthetic, electric-blue accents, and a complete member experience.

![Tech](https://img.shields.io/badge/Stack-React%20%2B%20FastAPI%20%2B%20MongoDB-0066FF)

## Features

- **Marketing site** — Home (hero, about, classes grid, pricing, trainers, testimonials, BMI calculator, blog preview, FAQ, CTA), Classes/Schedule, Membership, Trainers, Contact, Blog
- **Auth** — JWT email/password with bcrypt + httpOnly cookies
- **Class booking** — weekly schedule with one-click booking + member dashboard
- **Stripe checkout** — 3 membership tiers (Basic/Standard/Premium) × monthly/annual
- **Transactional emails** — Resend integration for contact auto-reply, newsletter welcome, booking confirmation
- **BMI calculator** — metric/imperial with category indicator
- **Premium dark UI** — Oswald display headings, Outfit body, scroll reveals, glow CTAs

## Tech Stack

- **Frontend**: React 19, Tailwind CSS, Shadcn UI, lucide-react, axios, react-router-dom
- **Backend**: FastAPI, Motor (async MongoDB), PyJWT, bcrypt, emergentintegrations (Stripe), resend
- **Database**: MongoDB

## Local Development

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env  # fill in real values
uvicorn server:app --reload --port 8001
```

### Frontend
```bash
cd frontend
yarn install
cp .env.example .env  # set REACT_APP_BACKEND_URL=http://localhost:8001
yarn start
```

## Default Seeded Accounts

- Admin: `admin@ironforge.com` / `IronForge@2026`
- Member: `member@ironforge.com` / `Member@2026`

## Deployment

- **Frontend → Netlify/Vercel** (`yarn build`, publish `frontend/build`)
- **Backend → Render/Railway/Fly.io** (`uvicorn server:app --host 0.0.0.0 --port $PORT`)
- **Database → MongoDB Atlas** (M0 free tier)

See `/app/memory/PRD.md` for full architecture and roadmap.

## License

Private. All rights reserved.
