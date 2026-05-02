# 🎣 Fishing Tripper API

<div align="center">

![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=for-the-badge&logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-6.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7.x-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-Payment-635BFF?style=for-the-badge&logo=stripe&logoColor=white)

A robust, production-ready REST API for the **Fishing Tripper** platform — a full-featured fishing trip booking system. It supports boat listings, captain management, trip bookings, Stripe payment processing, BullMQ background jobs, and Redis caching.

</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Database Setup](#-database-setup)
- [Redis Setup](#-redis-setup-with-docker)
- [Running the Application](#-running-the-application)
- [Available Scripts](#-available-scripts)
- [Project Structure](#-project-structure)
- [API Reference](#-api-reference)
- [Authentication](#-authentication)
- [Troubleshooting](#-troubleshooting)
- [Security](#-security)

---

## ✨ Features

- 🔐 **JWT Authentication** — Access & refresh token strategy with Google OAuth2 support
- 🚤 **Boat Management** — Full CRUD for boat listings with image uploads
- 📅 **Booking System** — End-to-end trip booking with availability checks
- 💳 **Stripe Payments** — Payment intents, captain Stripe Connect accounts, and webhook handling
- 📧 **Email Notifications** — Transactional emails via Nodemailer with queue-based delivery (BullMQ)
- ⚡ **Redis Caching** — Query caching with Redis for high-performance responses
- 📁 **File Uploads** — Image uploads to DigitalOcean Spaces / AWS S3
- 🔍 **Advanced Search & Filtering** — Flexible query builder with pagination and sorting
- 🛡️ **Role-Based Access Control** — User, Captain, Admin, and Super Admin roles
- 🐳 **Docker Ready** — Redis via Docker Compose

---

## 🛠 Tech Stack

| Layer         | Technology                           |
| ------------- | ------------------------------------ |
| Runtime       | Node.js (v18+)                       |
| Language      | TypeScript                           |
| Framework     | Express.js                           |
| ORM           | Prisma                               |
| Database      | MongoDB (Atlas or local)             |
| Cache         | Redis                                |
| Queue         | BullMQ                               |
| Payments      | Stripe (Payment Intents + Connect)   |
| Auth          | JWT + Passport.js (Google OAuth 2.0) |
| Email         | Nodemailer (SMTP)                    |
| File Storage  | DigitalOcean Spaces / AWS S3         |
| Validation    | Zod                                  |
| Containerized | Docker / Docker Compose              |

---

## 🔧 Prerequisites

Ensure the following are installed on your machine before getting started:

| Tool                    | Version        | Link                     |
| ----------------------- | -------------- | ------------------------ |
| Node.js                 | v18+           | https://nodejs.org/      |
| npm / yarn / bun        | Latest         | https://npmjs.com        |
| Docker & Docker Compose | Latest         | https://www.docker.com/  |
| MongoDB                 | Local or Atlas | https://www.mongodb.com/ |
| Git                     | Latest         | https://git-scm.com/     |

---

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/fishing-tripper-api.git
cd fishing-tripper-api
```

> If you received this as a ZIP archive, extract it and navigate into the folder.

### 2. Install Dependencies

```bash
# Using npm
npm install

# Using yarn
yarn install

# Using bun
bun install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Then open `.env` and fill in your values. See the [Environment Variables](#-environment-variables) section for details.

### 4. Start Redis via Docker

```bash
npm run docker
# or
docker-compose up -d
```

### 5. Generate Prisma Client & Run Migrations

```bash
npm run pg   # Generate Prisma client
npm run pm   # Run migrations
```

### 6. Start the Development Server

```bash
npm run dev
```

The API will be available at **http://localhost:5000**

### 7. Start the Background Worker (separate terminal)

```bash
npm run worker
```

---

## 📝 Environment Variables

Create a `.env` file in the project root with the following variables:

```env
# ── Application ──────────────────────────────────────────────
NODE_ENV=development
PORT=5000

# ── Database ─────────────────────────────────────────────────
# Local MongoDB
DATABASE_DEV_URL=mongodb://localhost:27017/fishing-tripper
# MongoDB Atlas
# DATABASE_DEV_URL=mongodb+srv://<username>:<password>@cluster.mongodb.net/fishing-tripper

# ── Redis ────────────────────────────────────────────────────
REDIS_URL=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# ── JWT Secrets ──────────────────────────────────────────────
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_ACCESS_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=30d
JWT_RESET_PASSWORD_SECRET=your_reset_password_secret
JWT_RESET_PASSWORD_EXPIRES_IN=5m
JWT_PASSWORD_RESET_SECRET=your_password_reset_secret
JWT_PASSWORD_RESET_EXPIRES_IN=5m

# ── Email / SMTP ─────────────────────────────────────────────
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password
TRANSPORT_EMAIL=your_email@gmail.com
MAIL=your_email@gmail.com
MAIL_PASS=your_app_specific_password

# ── Admin Credentials ────────────────────────────────────────
ADMIN_MAIL=admin@fishingTripper.com
ADMIN_PASS=your_admin_password
SUPER_ADMIN_PASSWORD=your_super_admin_password

# ── OAuth ────────────────────────────────────────────────────
OAUTH_DEFAULT_PASS=default_oauth_password_here
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# ── Base URLs ────────────────────────────────────────────────
BASE_URL_SERVER=http://localhost:5000
PROD_BASE_URL_SERVER=https://your-production-api.com
BASE_URL_CLIENT=http://localhost:3000
PROD_BASE_URL_CLIENT=https://your-production-frontend.com

# ── Stripe ───────────────────────────────────────────────────
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
WEBHOOK_SECRET_DEV=whsec_your_dev_webhook_secret
WEBHOOK_SECRET_PROD=whsec_your_prod_webhook_secret

# ── Security ─────────────────────────────────────────────────
BCRYPT_SALT_ROUNDS=12
SESSION_SECRET=your_session_secret

# ── File Storage (DigitalOcean / AWS S3) ─────────────────────
DO_SPACES_ENDPOINT=your_spaces_endpoint
DO_SPACES_KEY=your_spaces_key
DO_SPACES_SECRET=your_spaces_secret
DO_SPACES_BUCKET=your_bucket_name
```

> ⚠️ **Never commit your `.env` file to version control.** Add it to `.gitignore`.

---

## 🗄️ Database Setup

### Option A — Local MongoDB

1. Install and start MongoDB locally
2. Set `DATABASE_DEV_URL=mongodb://localhost:27017/fishing-tripper` in `.env`

### Option B — MongoDB Atlas (Recommended for Production)

1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster and obtain the connection string
3. Set `DATABASE_DEV_URL=mongodb+srv://<user>:<pass>@cluster.mongodb.net/fishing-tripper`

### Prisma Commands

```bash
# Generate Prisma client (run after any schema change)
npm run pg

# Apply migrations
npm run pm

# Open Prisma Studio (GUI for your database)
npx prisma studio
```

Prisma Studio opens at **http://localhost:5555**.

---

## 🐳 Redis Setup with Docker

Redis is used for caching responses and managing BullMQ job queues.

```bash
# Start Redis container (detached)
npm run docker

# Verify it's running
docker ps

# Stop Redis
docker-compose down
```

The `docker-compose.yml` spins up Redis on port **6379** using the password from your `.env`.

---

## ▶️ Running the Application

### Development Mode (hot-reload)

```bash
npm run dev
```

### Production Build

```bash
# Compile TypeScript → JavaScript
npm run build

# Start production server
npm start
```

### Background Worker

The worker processes the BullMQ email queue. Run it in a separate terminal:

```bash
npm run worker
```

### Seed the Database (optional)

```bash
npm run seed:boats          # Seed boat listings
npm run seed:comprehensive  # Seed comprehensive boat data
npm run seed:users          # Seed user accounts
```

---

## 📜 Available Scripts

| Script                         | Description                                    |
| ------------------------------ | ---------------------------------------------- |
| `npm run dev`                | Start development server with hot-reload       |
| `npm start`                  | Start production server (requires build)       |
| `npm run build`              | Compile TypeScript to JavaScript               |
| `npm run worker`             | Start BullMQ background job worker             |
| `npm run pm`                 | Run Prisma migrations (`prisma migrate dev`) |
| `npm run pg`                 | Generate Prisma client (`prisma generate`)   |
| `npm run docker`             | Start Docker services (Redis)                  |
| `npm run seed:boats`         | Seed boat data                                 |
| `npm run seed:comprehensive` | Seed comprehensive boat data                   |
| `npm run seed:users`         | Seed user accounts                             |
| `npm run lint:check`         | Check for ESLint errors                        |
| `npm run lint:fix`           | Auto-fix ESLint errors                         |
| `npm run prettier:fix`       | Auto-format code with Prettier                 |

---

## 📁 Project Structure

```
fishing-tripper-api/
│
├── prisma/
│   └── schema.prisma               # Prisma data models (MongoDB)
│
├── src/
│   ├── app/
│   │   ├── builder/
│   │   │   └── QueryBuilder.ts     # Generic query builder (filter, sort, paginate)
│   │   ├── DB/
│   │   │   └── index.ts            # DB connection setup
│   │   ├── errors/
│   │   │   ├── AppError.ts         # Custom application error class
│   │   │   └── handleZodError.ts   # Zod validation error handler
│   │   ├── interface/              # Shared TypeScript interfaces & types
│   │   ├── middlewares/
│   │   │   ├── auth.ts             # JWT authentication middleware
│   │   │   ├── globalErrorHandler.ts
│   │   │   └── validateRequest.ts  # Zod request validation middleware
│   │   ├── modules/
│   │   │   ├── Auth/               # Register, login, OAuth, password reset
│   │   │   ├── Boat/               # Boat CRUD, search, filtering
│   │   │   ├── Booking/            # Trip booking lifecycle
│   │   │   ├── User/               # User profile management
│   │   │   ├── UploadFile/         # File/image upload handling
│   │   │   ├── webHook/            # Stripe webhook listener
│   │   │   └── Debug/              # Internal debug endpoints
│   │   ├── query/
│   │   │   └── Redis/              # Redis cache utilities
│   │   ├── queue/
│   │   │   ├── queues/             # BullMQ queue definitions
│   │   │   └── worker/             # BullMQ worker processors
│   │   ├── routes/
│   │   │   └── index.ts            # Central route aggregator
│   │   └── utils/                  # Shared utility functions
│   │       ├── catchAsync.ts       # Async error wrapper
│   │       ├── sendResponse.ts     # Standardised API response helper
│   │       ├── generateToken.ts    # JWT token generation
│   │       ├── fileUploader.ts     # Multer + cloud upload handler
│   │       ├── createPaymentIntent.ts
│   │       ├── createStripeAccount.ts
│   │       └── sendMail.ts         # Email sending utility
│   │
│   ├── config/
│   │   ├── index.ts                # App configuration (reads .env)
│   │   └── redis-connection.ts     # Redis client configuration
│   ├── seedData/                   # Database seed scripts
│   ├── app.ts                      # Express application setup
│   └── server.ts                   # HTTP server entry point
│
├── docs/                           # Extended API documentation
├── uploads/                        # Local file uploads (dev only)
├── docker-compose.yml              # Docker services (Redis)
├── package.json
├── tsconfig.json
└── README.md
```

---

## 📡 API Reference

Base URL: `http://localhost:5000/api/v1`

### Auth Endpoints

| Method | Endpoint                  | Description               | Auth Required |
| ------ | ------------------------- | ------------------------- | ------------- |
| POST   | `/auth/register`        | Register a new user       | ❌            |
| POST   | `/auth/login`           | Login and receive tokens  | ❌            |
| POST   | `/auth/refresh-token`   | Refresh access token      | ❌            |
| POST   | `/auth/forgot-password` | Send password reset email | ❌            |
| POST   | `/auth/reset-password`  | Reset password with token | ❌            |
| GET    | `/auth/google`          | Initiate Google OAuth     | ❌            |
| GET    | `/auth/google/callback` | Google OAuth callback     | ❌            |

### User Endpoints

| Method | Endpoint       | Description              | Auth Required |
| ------ | -------------- | ------------------------ | ------------- |
| GET    | `/users/me`  | Get current user profile | ✅ User       |
| PATCH  | `/users/me`  | Update profile           | ✅ User       |
| GET    | `/users`     | List all users           | ✅ Admin      |
| DELETE | `/users/:id` | Delete a user            | ✅ Admin      |

### Boat Endpoints

| Method | Endpoint      | Description               | Auth Required |
| ------ | ------------- | ------------------------- | ------------- |
| GET    | `/boat`     | List all boats (filtered) | ❌            |
| GET    | `/boat/:id` | Get boat details          | ❌            |
| POST   | `/boat`     | Create a boat listing     | ✅ Captain    |
| PATCH  | `/boat/:id` | Update boat listing       | ✅ Captain    |
| DELETE | `/boat/:id` | Delete boat listing       | ✅ Captain    |

### Booking Endpoints

| Method | Endpoint         | Description           | Auth Required    |
| ------ | ---------------- | --------------------- | ---------------- |
| POST   | `/booking`     | Create a booking      | ✅ User          |
| GET    | `/booking`     | Get user bookings     | ✅ User          |
| GET    | `/booking/:id` | Get booking details   | ✅ User          |
| PATCH  | `/booking/:id` | Update booking status | ✅ Captain/Admin |
| DELETE | `/booking/:id` | Cancel booking        | ✅ User          |

### Upload Endpoints

| Method | Endpoint           | Description            | Auth Required |
| ------ | ------------------ | ---------------------- | ------------- |
| POST   | `/upload/image`  | Upload a single image  | ✅ Any        |
| POST   | `/upload/images` | Upload multiple images | ✅ Any        |

### Stripe Webhook

| Method | Endpoint            | Description          |
| ------ | ------------------- | -------------------- |
| POST   | `/stripe-webhook` | Stripe event handler |

### Admin Dashboard

| URL               | Description                         |
| ----------------- | ----------------------------------- |
| `/admin/queues` | BullMQ queue dashboard (Bull Board) |

---

## 🔐 Authentication

The API uses a **JWT Bearer token** strategy.

1. Register or login to receive `accessToken` and `refreshToken`
2. Include the access token in all protected requests:

```http
Authorization: Bearer <your_access_token>
```

3. When the access token expires, use the refresh token to obtain a new one via `/auth/refresh-token`

### Roles

| Role            | Permissions                                           |
| --------------- | ----------------------------------------------------- |
| `USER`        | Browse boats, create bookings, manage own profile     |
| `CAPTAIN`     | All user permissions + manage own boats               |
| `ADMIN`       | All captain permissions + manage all users & bookings |
| `SUPER_ADMIN` | Full platform access                                  |

### Testing with Postman

Import **`Fishing_Tripper_API.postman_collection.json`** into Postman for pre-configured requests with environment variable support.

---

## 🐛 Troubleshooting

### Redis Connection Refused

```
Error: connect ECONNREFUSED 127.0.0.1:6379
```

**Fix:** Start Redis with Docker:

```bash
docker-compose up -d
```

---

### Database Connection Error

```
Error: Can't reach database server
```

**Fix:**

- Verify `DATABASE_DEV_URL` in `.env`
- Ensure MongoDB is running (local) or check network access (Atlas)
- Whitelist your IP address in MongoDB Atlas Network Access

---

### Prisma Client Not Initialized

```
Error: @prisma/client did not initialize yet
```

**Fix:**

```bash
npm run pg
```

---

### Port Already in Use

```
Error: listen EADDRINUSE :::5000
```

**Fix:**

```bash
# macOS / Linux
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

---

### TypeScript Compilation Errors

**Fix:**

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

### Emails Not Sending

**Fix:**

- Verify SMTP credentials in `.env`
- For Gmail, use an [App Password](https://support.google.com/accounts/answer/185833) — not your regular password
- Ensure the background worker is running: `npm run worker`

---

## 🔒 Security

- 🔑 **Never** commit your `.env` file — add it to `.gitignore`
- Use strong, randomly-generated secrets for all JWT keys and passwords
- Rotate JWT secrets periodically in production
- Always use **HTTPS** in production
- Regularly audit dependencies: `npm audit fix`
- Stripe webhook endpoints are verified using the Stripe signing secret

---

## 📄 License

This project is licensed under the **ISC License**. See the `package.json` for details.

---

<div align="center">
  <strong>Fishing Tripper API</strong> — Built with ❤️ using Node.js, TypeScript & Prisma
</div>
