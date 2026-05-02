# FishingTripper API Documentation

## Table of Contents

1. [Project Overview](#project-overview)
2. [Folder & File Structure](#folder--file-structure)
3. [Application Flow](#application-flow)
4. [Environment & Configuration](#environment--configuration)
5. [API Endpoints](#api-endpoints)
6. [Database Layer](#database-layer)
7. [Middleware](#middleware)
8. [Third-Party Integrations](#third-party-integrations)
9. [Security Considerations](#security-considerations)
10. [Known Limitations / TODOs](#known-limitations--todos)

---

## Project Overview

### Purpose of the Backend

The FishingTripper backend is a comprehensive boat charter booking platform that connects fishing enthusiasts with boat captains. The system facilitates the booking of private and group fishing charters, handles payment processing, manages boat listings, and provides communication between customers and captains.

### High-level System Responsibilities

- **User Management**: Registration, authentication, profile management for customers, captains, and admins
- **Boat & Trip Management**: CRUD operations for boat listings and fishing trips
- **Booking System**: Handle private and group charter bookings with payment processing
- **Payment Processing**: Integration with Stripe for secure payment handling
- **Email Communications**: Automated email notifications for bookings, confirmations, and cancellations
- **File Management**: Upload and storage of boat images and videos
- **Admin Dashboard**: Administrative oversight of bookings, boats, and users

### Tech Stack

- **Framework**: Express.js with TypeScript
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT-based auth + OAuth (Google)
- **Payment**: Stripe payment processing
- **Email**: Nodemailer with SMTP
- **File Storage**: AWS S3 (DigitalOcean Spaces)
- **Queue System**: BullMQ with Redis
- **Image Processing**: Sharp
- **Validation**: Zod schema validation

---

## Folder & File Structure

```
├── src/
│   ├── app.ts                    # Express app configuration
│   ├── server.ts                 # Server entry point
│   ├── config/                   # Configuration files
│   │   ├── index.ts              # Main config exports
│   │   └── redis-connection.ts   # Redis connection setup
│   ├── app/
│   │   ├── builder/              # Query builder utilities
│   │   ├── DB/                   # Database seeding
│   │   ├── errors/               # Custom error handling
│   │   ├── interface/            # TypeScript interfaces
│   │   ├── middlewares/          # Express middlewares
│   │   ├── modules/              # Feature modules
│   │   │   ├── Auth/            # Authentication module
│   │   │   ├── User/            # User management
│   │   │   ├── Boat/            # Boat management
│   │   │   ├── Booking/         # Booking system
│   │   │   ├── UploadFile/      # File upload handling
│   │   │   └── webHook/         # Stripe webhooks
│   │   ├── queue/               # Background job processing
│   │   ├── routes/              # Route definitions
│   │   └── utils/               # Utility functions
│   └── seedData/                # Database seeding scripts
├── prisma/                      # Database schema
├── uploads/                     # Local file storage
├── package.json                 # Dependencies & scripts
└── docker-compose.yml          # Docker configuration
```

### Important Files

- **Entry Point**: `src/server.ts` - Server startup and worker initialization
- **App Configuration**: `src/app.ts` - Express app setup, middleware, CORS, Passport
- **Routes**: `src/app/routes/index.ts` - Main route aggregator
- **Database Schema**: `prisma/schema.prisma` - MongoDB data models
- **Configuration**: `src/config/index.ts` - Environment variable mapping

---

## Application Flow

### Request Lifecycle

1. **Request → CORS & Security Headers** (`app.ts`)
2. **Body Parsing** (JSON, URL-encoded, raw for webhooks)
3. **Route Matching** (`/api/v1/*`)
4. **Authentication Middleware** (JWT verification)
5. **Request Validation** (Zod schemas)
6. **Controller** (request handling)
7. **Service Layer** (business logic)
8. **Database Operations** (Prisma)
9. **Response** (standardized JSON format)

### Authentication & Authorization Flow

1. **Login/Register** → JWT token generation
2. **OAuth Flow** (Google) → Profile data extraction → JWT generation
3. **Protected Routes** → `auth()` middleware → Token verification
4. **Role-based Access Control** → Role checking (USER, CAPTAIN, ADMIN, SUPERADMIN)
5. **Token Expiry Handling** → Refresh token mechanism

### Error Handling Strategy

- **Global Error Handler** (`globalErrorHandler.ts`)
- **Custom App Errors** (`AppError.ts`)
- **Prisma Error Mapping** (P2002, P2003, P2025, etc.)
- **Zod Validation Errors** (`handleZodError.ts`)
- **JWT Error Handling** (expired, invalid tokens)

---

## Environment & Configuration

### Required Environment Variables

```bash
# Server Configuration
NODE_ENV=development|production
PORT=5135
SECRET=your_session_secret

# Database
DATABASE_DEV_URL=mongodb://connection_string

# JWT Configuration
JWT_ACCESS_SECRET=your_access_secret
JWT_ACCESS_EXPIRES_IN=24h
JWT_REFRESH_SECRET=your_refresh_secret
JWT_REFRESH_EXPIRES_IN=7d
JWT_RESET_PASSWORD_SECRET=reset_secret
JWT_RESET_PASSWORD_EXPIRES_IN=15m

# Stripe Payment
STRIPE_PUBLIC_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
WEBHOOK_SECRET_DEV=whsec_...
WEBHOOK_SECRET_PROD=whsec_...

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
TRANSPORT_EMAIL=your_transport_email@domain.com

# Redis Configuration
REDIS_URL=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
FACEBOOK_CLIENT_ID=your_facebook_client_id
FACEBOOK_CLIENT_SECRET=your_facebook_client_secret

# Admin Configuration
ADMIN_MAIL=admin@fishingtripper.com
ADMIN_PASS=secure_admin_password
SUPER_ADMIN_PASSWORD=super_secure_password

# URLs
BASE_URL_SERVER=http://localhost:5135
PROD_BASE_URL_SERVER=https://api.fishingtripper.com
BASE_URL_CLIENT=http://localhost:3000
PROD_BASE_URL_CLIENT=https://fishingtripper.com

# Security
BCRYPT_SALT_ROUNDS=12
OAUTH_DEFAULT_PASS=default_oauth_password
```

### Configuration Files

- **Main Config** (`src/config/index.ts`): Centralizes all environment variables
- **Redis Connection** (`src/config/redis-connection.ts`): Redis client setup

---

## API Endpoints

### Base URL: `/api/v1`

### Authentication Endpoints (`/auth`)

| Method | Endpoint | Description | Auth Required | Request Body |
|--------|----------|-------------|---------------|--------------|
| POST | `/auth/login` | User login with email/password | No | `{email, password}` |
| GET | `/auth/google` | Initiate Google OAuth | No | N/A |
| GET | `/auth/google/callback` | Google OAuth callback | No | N/A |
| GET | `/auth/success` | OAuth success handler | No | N/A |
| GET | `/auth/google/logout` | Google logout | No | N/A |
| POST | `/auth/forget-password` | Send password reset email | No | `{email}` |
| GET | `/auth/verify` | Verify email token | No | Query: `token` |
| POST | `/auth/reset-password` | Reset password with token | No | `{token, newPassword}` |
| POST | `/auth/test-mail` | Test email functionality | No | `{to, subject, html}` |

**Example Login Request:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Example Login Response:**
```json
{
  "success": true,
  "statusCode": 200,
  "message": "User logged in successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "id": "userId",
      "email": "user@example.com",
      "role": "USER"
    }
  }
}
```

### User Management Endpoints (`/users`)

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/users/register` | User registration | No | N/A |
| POST | `/users/resend-verification-email` | Resend email verification | No | N/A |
| GET | `/users/` | Get all users | Yes | ADMIN, SUPERADMIN |
| GET | `/users/me` | Get current user profile | Yes | All roles |
| GET | `/users/:id` | Get user by ID | Yes | ADMIN, SUPERADMIN |
| PUT | `/users/update-profile` | Update user profile | Yes | All authenticated |
| GET | `/users/verify-email/:token` | Verify email address | No | N/A |
| PUT | `/users/update-user/:id` | Update user role/status | Yes | ADMIN |
| POST | `/users/send-otp` | Send OTP for verification | Yes | All authenticated |
| POST | `/users/change-password` | Change user password | Yes | All authenticated |
| POST | `/users/active-stripe-account` | Activate Stripe account | Yes | USER, CAPTAIN |
| POST | `/users/cancel-subscriptions` | Cancel Stripe subscriptions | Yes | CAPTAIN |
| PATCH | `/users/stripe/charge-enable` | Enable Stripe charges | Yes | CAPTAIN |
| POST | `/users/support` | Contact support | Yes | USER, CAPTAIN |
| POST | `/users/send-email-more-info/:captainId` | Send info request to captain | Yes | ADMIN, SUPERADMIN |
| POST | `/users/send-email-reset-password/:captainId` | Send password reset to captain | Yes | ADMIN, SUPERADMIN |
| DELETE | `/users/:id` | Delete user | Yes | ADMIN, SUPERADMIN |

**Example Registration Request:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "securepassword123",
  "registerType": "EMAILPASS"
}
```

### Boat Management Endpoints (`/boat`)

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/boat/` | Create new boat listing | Yes | USER, ADMIN, SUPERADMIN, CAPTAIN |
| GET | `/boat/` | Get all boats (with filters) | No | N/A |
| GET | `/boat/get-boat-for-every-city` | Get boats grouped by city | No | N/A |
| GET | `/boat/my-boat` | Get captain's boats | Yes | CAPTAIN |
| GET | `/boat/get-captain/:captainId` | Get boats by captain ID | Yes | ADMIN, SUPERADMIN |
| GET | `/boat/:boatId` | Get single boat details | No | N/A |
| PATCH | `/boat/status/:boatId` | Update boat approval status | Yes | ADMIN, SUPERADMIN |
| PUT | `/boat/:boatId` | Update boat details | Yes | CAPTAIN |
| DELETE | `/boat/:boatId` | Delete boat | Yes | USER |

**Trip Management Sub-routes:**

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/boat/:boatId/create-trip` | Create trip for boat | Yes | CAPTAIN |
| GET | `/boat/trip/:tripId` | Get single trip details | Yes | CAPTAIN |
| PATCH | `/boat/trip/:tripId` | Update trip | Yes | CAPTAIN |
| DELETE | `/boat/trip/:tripId` | Delete trip | Yes | CAPTAIN |

**Example Boat Creation Request:**
```json
{
  "listingType": "Fishing Charter",
  "guests": 6,
  "boatType": "Sport Fishing",
  "manufacturer": "Boston Whaler",
  "boatLength": 32,
  "modelYear": 2020,
  "description": "Professional fishing charter",
  "facilities": ["GPS", "Fish Finder", "Safety Equipment"],
  "gearAndCrew": ["Fishing Rods", "Bait", "Captain"]
}
```

### Booking Endpoints (`/booking`)

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/booking/` | Create new booking | Optional | All (supports group inquiries) |
| GET | `/booking/` | Get all bookings | Yes | All authenticated |
| GET | `/booking/:bookingId` | Get single booking | No | N/A |
| PUT | `/booking/:id` | Update booking | No | N/A |
| DELETE | `/booking/:id` | Delete booking | No | N/A |
| PUT | `/booking/cancel-booking/:bookingId` | Cancel booking | Yes | USER, CAPTAIN, ADMIN, SUPERADMIN |
| GET | `/booking/booking/my-booking` | Get user's bookings | Yes | USER, CAPTAIN |
| GET | `/booking/dashboard` | Admin dashboard data | Yes | ADMIN, SUPERADMIN |
| GET | `/booking/calendar` | Captain's calendar view | Yes | CAPTAIN |
| POST | `/booking/send-email-captain/:captainId` | Send email to captain | Yes | USER, CAPTAIN |

**Example Booking Request (Private Charter):**
```json
{
  "boatId": "boat_id_here",
  "tripId": "trip_id_here",
  "tripDate": "2026-03-15T00:00:00.000Z",
  "groupSize": 4,
  "amount": "full",
  "bookingType": true,
  "cardDetails": {
    "number": "4242424242424242",
    "exp_month": "12",
    "exp_year": "2027",
    "cvc": "123",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890"
  }
}
```

**Example Group Inquiry Request:**
```json
{
  "boatId": "boat_id_here",
  "tripId": "trip_id_here", 
  "tripDate": "2026-03-15T00:00:00.000Z",
  "bookingType": false,
  "memberInfo": {
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane@example.com",
    "phoneNumber": "+1234567890",
    "fishingType": "Deep Sea",
    "targetSpecies": "Tuna",
    "details": "Experienced angler"
  }
}
```

### File Upload Endpoints (`/file`)

| Method | Endpoint | Description | Auth Required | Roles |
|--------|----------|-------------|---------------|-------|
| POST | `/file/upload` | Upload images/videos | Yes | USER, CAPTAIN |
| POST | `/file/delete-file` | Delete file from storage | Yes | USER, CAPTAIN |

**Example File Upload (multipart/form-data):**
```
Content-Type: multipart/form-data
files: [File objects]
```

### Webhook Endpoints

| Method | Endpoint | Description | Auth Required | Content-Type |
|--------|----------|-------------|---------------|--------------|
| POST | `/api/v1/stripe-webhook` | Stripe payment webhooks | No | application/json (raw) |

---

## Database Layer

### Core Models

#### User Model
- **Primary Key**: `id` (ObjectId)
- **Unique Fields**: `email`
- **Key Fields**: `firstName`, `lastName`, `email`, `password`, `role`, `status`, `accountId` (Stripe), `customerId` (Stripe)
- **Relationships**: 
  - One-to-Many: `Boat`, `Booking`, `Payment`
  - One-to-One: `PaymentMethod`

#### Boat Model
- **Primary Key**: `id` (ObjectId)
- **Foreign Key**: `userId` → User
- **Key Fields**: `listingType`, `guests`, `boatType`, `manufacturer`, `boatLength`, `modelYear`, `approvalStatus`
- **Relationships**:
  - Many-to-One: `User` (captain)
  - One-to-Many: `BoatImages`, `BoatVideos`, `Fishing`, `MeetingPoint`, `Description`, `Trips`, `Booking`

#### Trips Model
- **Primary Key**: `id` (ObjectId)
- **Foreign Key**: `boatId` → Boat
- **Key Fields**: `tripName`, `duration`, `price`, `tripType`, `tripStatus`, `maxParticipants`
- **Trip Types**: `PRIVATE`, `GROUP`, `BOTH`
- **Trip Status**: `OPEN`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `FULL`

#### Booking Model
- **Primary Key**: `id` (ObjectId)
- **Foreign Keys**: `userId` → User, `boatId` → Boat, `tripId` → Trips
- **Key Fields**: `groupSize`, `payFirst`, `payDue`, `paymentStatus`, `tripDate`, `bookingType`, `status`
- **Booking Types**: `PRIVATE`, `GROUP`
- **Booking Status**: `PENDING`, `COMPLETE`, `CANCEL`, `UPCOMING`

#### Payment Model
- **Primary Key**: `id` (ObjectId)
- **Foreign Keys**: `userId`, `captainId` → User, `bookingId` → Booking
- **Key Fields**: `amount`, `transactionId`, `receiptUrl`

### Key Relationships

1. **User → Boat**: One captain can have multiple boats
2. **Boat → Trips**: One boat can have multiple trip offerings
3. **User → Booking**: One user can make multiple bookings
4. **Booking → Payment**: Each booking can have multiple payments
5. **GroupMember → Booking**: Support for group charter members

### Database Constraints

- **Unique Constraints**: User email
- **Required Fields**: Enforced via Prisma schema validation
- **Enums**: Defined for roles, status, booking types, etc.
- **Cascading Deletes**: Properly configured for related entities

---

## Middleware

### Authentication Middleware (`auth.ts`)
- **Purpose**: JWT token verification and user authorization
- **Features**: 
  - Bearer token extraction
  - Token verification with configurable roles
  - User existence validation
  - Role-based access control
- **Applied to**: Most protected routes

### Global Error Handler (`globalErrorHandler.ts`)
- **Purpose**: Centralized error handling and response formatting
- **Handles**:
  - Zod validation errors
  - Prisma database errors (P2002, P2003, P2025, etc.)
  - JWT errors (expired, invalid)
  - Custom AppError instances
- **Applied to**: All routes (Express error middleware)

### Request Validation (`validateRequest.ts`)
- **Purpose**: Zod schema validation for request bodies
- **Features**: Schema-based validation with detailed error messages
- **Applied to**: Routes requiring input validation

### Optional Auth Middleware (Booking routes)
- **Purpose**: Allow both authenticated and anonymous requests
- **Use Case**: Group charter inquiries from non-registered users

---

## Third-Party Integrations

### Stripe Payment Processing
- **Setup**: Configured in `config/index.ts`
- **Features**:
  - Payment intent creation
  - Customer management
  - Subscription handling for captains
  - Webhook processing for payment events
  - Connect accounts for captain payouts

**Key Stripe Operations:**
- Customer creation and management
- Payment method storage
- Charge processing
- Refund handling
- Account onboarding for captains

### Email Service (Nodemailer)
- **Configuration**: SMTP with Gmail/custom provider
- **Queue System**: BullMQ for background email processing
- **Templates**: HTML email templates for various scenarios
- **Use Cases**:
  - User registration/verification
  - Booking confirmations
  - Payment receipts
  - Admin notifications

### File Storage (AWS S3/DigitalOcean Spaces)
- **Purpose**: Store boat images and videos
- **Features**: 
  - Multi-file upload support
  - Image processing with Sharp
  - File deletion capabilities
- **Integration**: Via AWS SDK

### Redis & Queue System
- **Purpose**: Background job processing and caching
- **Configuration**: IORedis client
- **Queues**: 
  - Email queue (BullMQ)
  - Queue dashboard at `/admin/queues`

### OAuth Integration
- **Google OAuth**: Full implementation with Passport.js
- **Facebook OAuth**: Configured but limited implementation
- **Session Management**: Express sessions with Redis storage

---

## Security Considerations

### Authentication Strategy
- **Primary**: JWT-based authentication
- **Token Types**: Access tokens (24h) and refresh tokens (7d)
- **Storage**: Tokens sent via HTTP headers (Bearer)
- **OAuth**: Google OAuth 2.0 integration

### Input Validation
- **Schema Validation**: Zod schemas for all input
- **SQL Injection Protection**: Prisma ORM provides built-in protection
- **XSS Protection**: Input sanitization in validation layer

### CORS Configuration
- **Allowed Origins**: Configured for development and production domains
- **Credentials**: Enabled for authenticated requests
- **Methods**: Standard HTTP methods

### Security Headers
- **Cross-Origin Policies**: Configured for OAuth popup handling
- **Content Security**: Basic headers implemented

### Password Security
- **Hashing**: bcrypt with configurable salt rounds (12)
- **Reset Tokens**: JWT-based with short expiration (15 minutes)

### Rate Limiting
- **Status**: Not explicitly implemented in current codebase
- **Recommendation**: Should be added for production

---

## Known Limitations / TODOs

### Current Limitations

1. **Rate Limiting**: No rate limiting middleware implemented
2. **API Versioning**: Basic versioning (v1) but no version migration strategy
3. **Logging**: Console-based logging, no structured logging service
4. **Testing**: No unit tests or integration tests found
5. **API Documentation**: No automated API documentation (Swagger/OpenAPI)
6. **Monitoring**: No application performance monitoring
7. **Caching**: Redis available but limited caching implementation
8. **File Validation**: Limited file type and size validation
9. **Pagination**: Basic pagination but could be enhanced
10. **Search**: Basic search capabilities, no full-text search

### Technical Debt

1. **Error Messages**: Some error messages could be more user-friendly
2. **Code Comments**: Limited documentation in code
3. **Environment Validation**: No validation of required environment variables at startup
4. **Database Migrations**: Manual migration process
5. **Docker Configuration**: Basic Docker setup but not production-ready

### Commented Code
- Several commented sections in webhook service and boat controller
- Facebook OAuth implementation partially commented out
- Test functions commented in main app file

### Security Enhancements Needed
- Input sanitization for XSS prevention
- Rate limiting per IP/user
- Request size limiting
- Security headers middleware
- CSRF protection for web forms

### Performance Optimizations
- Database query optimization
- Response caching for frequently accessed data
- Image optimization and CDN integration
- Connection pooling optimization

---

## Development Scripts

```bash
# Development
npm run dev          # Start development server with hot reload
npm run worker       # Start background worker separately

# Database
npm run pm           # Run Prisma migrations
npm run pg           # Generate Prisma client
npm run seed         # Seed database with sample data
npm run seed:boats   # Seed boats specifically
npm run seed:users   # Seed users specifically

# Production
npm run build        # Build TypeScript to JavaScript
npm start            # Start production server
npm run prod:build   # Full production build with deps

# Docker
npm run docker       # Start Docker containers

# Code Quality
npm run lint:check   # Check ESLint rules
npm run lint:fix     # Fix ESLint issues
npm run prettier:check # Check Prettier formatting
npm run prettier:fix   # Fix Prettier formatting
```

This documentation provides a comprehensive overview of the FishingTripper backend API. The system is well-structured with clear separation of concerns, proper error handling, and integration with essential third-party services for a complete charter booking platform.