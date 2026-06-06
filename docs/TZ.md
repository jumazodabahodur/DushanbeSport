# Technical Specification: Sports Finder TJ

## 1. Design System (Minimalist Dark SaaS)
- **Background:** Deep black (`#09090b`)
- **Surfaces/Cards:** Charcoal (`#18181b`) with a `1px solid #27272a` border.
- **Accent:** Electric green (`#22c55e`) used ONLY for primary calls-to-action.
- **Rules:** Minimum 24px padding for containers. No complex tables—use clean cards. Modal-based booking flow.

## 2. Architecture (8-Page Flow)
1. **Homepage:** Dushanbe district search & Hero section.
2. **Venues List:** Grid of available fields.
3. **Venue Details:** Details, amenities, and available time slots.
4. **Booking Modal:** Lightweight overlay for Name/Phone input.
5. **Success State:** Green checkmark confirmation & Back button.
6. **User Dashboard:** Upcoming booked games.
7. **Host Dashboard:** Simple view of today's bookings.
8. **Support & Auth:** Simple login and FAQ.

## 3. Tech Stack
- Next.js (App Router)
- Tailwind CSS
- Prisma ORM (SQLite)
- TanStack Query for data fetching
