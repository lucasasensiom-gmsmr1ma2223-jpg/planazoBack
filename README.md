# Planazo (Backend)

API REST para el MVP **Planazo**: planes/experiencias + reservas con workflow.

## Stack
- Node.js + Express
- MongoDB + Mongoose
- Auth JWT (roles user/admin)
- Emails con Nodemailer (verify + reset password)
- Imágenes con Cloudinary (upload)
- Validación básica con Zod
- Middleware global de errores

## Modelos (6)
- User
- Plan (recurso principal)
- Booking (workflow: pending → confirmed → completed/cancelled)
- Review (1 por booking)
- Tag (N-N con Plan)
- Favorite (N-N User ↔ Plan)

## Reglas de negocio
1) Un Plan solo se puede reservar si está `published`
2) Capacidad: no se puede reservar si `bookedCount >= capacity`
3) No se puede cancelar una reserva `completed`
+ Única reserva por usuario y plan (índice unique)

## Endpoints principales
- Auth:
  - POST /api/auth/register
  - POST /api/auth/login
  - GET  /api/auth/verify?token=...
  - POST /api/auth/forgot
  - POST /api/auth/reset
- User:
  - GET /api/users/me
- Plans:
  - GET /api/plans (paginación + filtros + sort)
  - GET /api/plans/:id
  - POST /api/plans
  - PATCH /api/plans/:id
  - DELETE /api/plans/:id
  - POST /api/plans/:id/bookings
  - POST /api/plans/:id/favorite
- Bookings:
  - GET /api/bookings/me
  - PATCH /api/bookings/:id/cancel
- Media:
  - POST /api/media/upload

## Variables de entorno
Crea un `.env` basado en `.env.example`.

## Run
```bash
npm install
npm run dev