# Booking API Documentation

## Overview
This document provides comprehensive information about all Booking API endpoints, including authentication requirements, request/response examples, and use cases.

**Base URL**: `/api/booking`

---

## Table of Contents
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
  1. [Create Booking / Payment](#1-create-booking--payment)
  2. [Get All Bookings](#2-get-all-bookings)
  3. [Get Single Booking](#3-get-single-booking)
  4. [Get My Trips](#4-get-my-trips)
  5. [Update Booking](#5-update-booking)
  6. [Delete Booking](#6-delete-booking)
  7. [Cancel Booking](#7-cancel-booking)
  8. [Send Email to Captain](#8-send-email-to-captain)
  9. [Captain Calendar](#9-captain-calendar)
  10. [Admin Dashboard](#10-admin-dashboard)

---

## Authentication

### Auth Levels
- **No Auth**: Public endpoint, anyone can access
- **Optional Auth**: Works with or without authentication
- **USER**: Requires authenticated user with USER role
- **CAPTAIN**: Requires authenticated captain
- **ADMIN/SUPERADMIN**: Requires admin privileges

### Auth Header Format
```
Authorization: Bearer <your_jwt_token>
```

---

## API Endpoints

### 1. Create Booking / Payment

**Endpoint**: `POST /api/booking`

**Authentication**: Optional (Required for private bookings, optional for group inquiries)

**Description**: Creates a booking and processes payment for private charters or submits a group trip inquiry without payment.

#### Use Cases:
- **Private Charter Booking**: User books a specific boat/trip with immediate payment (authentication required)
- **Group Trip Inquiry**: User expresses interest in shared/group trips without specific boat selection (no authentication required)

#### Frontend Implementation Note:
The Next.js frontend allows unauthenticated group trip submissions. The Redux API automatically includes the Authorization header only when a user token exists in the state. For group inquiries (`bookingType: false`), the API accepts requests without authentication.

#### Request Body Examples:

##### Example 1: Private Charter Booking (Full Payment)
```json
{
  "boatId": "67890abcdef123456",
  "tripId": "12345tripid67890",
  "tripDate": "2026-03-15T08:00:00.000Z",
  "amount": "full",
  "paymentMethodId": "pm_1RfDyDPs8mVJ1TARNsnVcK3A",
  "groupSize": 4,
  "bookingType": true
}
```

##### Example 2: Private Charter Booking (Partial Payment - 30%)
```json
{
  "boatId": "67890abcdef123456",
  "tripId": "12345tripid67890",
  "tripDate": "2026-03-15T08:00:00.000Z",
  "amount": "partial",
  "paymentMethodId": "pm_1RfDyDPs8mVJ1TARNsnVcK3A",
  "groupSize": 2,
  "bookingType": true
}
```

##### Example 3: Group Trip Inquiry (No Authentication Required)
```json
{
  "bookingType": false,
  "where": "Miami Beach",
  "date": "2026-04-20",
  "groupSize": 6,
  "memberInfo": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john.doe@example.com",
    "phoneNumber": "+1234567890",
    "fishingType": "Offshore",
    "targetSpecies": "Marlin, Tuna",
    "details": "Looking for a full-day offshore fishing experience"
  }
}
```

#### How It Works:

**Private Booking Flow:**
1. ✅ Validates user authentication (required)
2. ✅ Verifies boat exists and is approved
3. ✅ Ensures captain has Stripe account enabled
4. ✅ Calculates payment amount (full or 30% partial)
5. ✅ Validates payment method from Stripe.js
6. ✅ Creates Stripe payment intent
7. ✅ Creates booking record in database
8. ✅ Sends confirmation emails to customer and captain

**Group Inquiry Flow:**
1. ✅ No authentication required - works for guest users
2. ✅ Validates member information (name, email, phone)
3. ✅ Creates group member record
4. ✅ Sends notification email to admin (tom@fishingtripper.com)
5. ✅ Returns success message (no payment required)
6. ✅ Admin manually follows up to match with other anglers

**Frontend Implementation (Next.js):**
```typescript
// Group charter form submission - No login required
const onSubmit = async (data: any) => {
  // No user authentication check for group inquiries
  const groupBookingInfo = {
    bookingType: false, // This makes it a group inquiry
    memberInfo: {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phoneNumber: data.phoneNumber,
      fishingType: data.fishingType || null,
      targetSpecies: data.targetSpecies || null,
      details: data.details || "Group charter inquiry"
    },
    where: location,
    date: tripDate,
    groupSize: numberOfGuests
  };

  // Redux RTK Query automatically handles auth header
  // If no token exists, request proceeds without Authorization
  const res = await bookingFN(groupBookingInfo);
};
```

#### Response Example (Success):
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Payment created successfully",
  "data": {
    "booking": {
      "id": "booking123456",
      "userId": "user123",
      "boatId": "boat456",
      "tripId": "trip789",
      "tripDate": "2026-03-15T08:00:00.000Z",
      "payFirst": 450,
      "payDue": 1050,
      "status": "PENDING",
      "bookingType": "PRIVATE"
    },
    "payment": {
      "id": "payment123",
      "transactionId": "pi_3Abc123Def",
      "amount": 450,
      "status": "PAID"
    }
  }
}
```

#### Validation Rules:
- **For Private Bookings**:
  - `boatId`: Required
  - `tripId`: Required
  - `tripDate`: Required (valid date format)
  - `paymentMethodId`: Required (from Stripe.js)
  - `groupSize`: Optional (minimum 1 if provided)
  - `amount`: Optional ("full" or "partial", defaults to full)

- **For Group Inquiries**:
  - `bookingType`: Must be `false`
  - `memberInfo.firstName`: Required
  - `memberInfo.lastName`: Required
  - `memberInfo.email`: Required (valid email format)
  - `memberInfo.phoneNumber`: Required
  - `memberInfo.fishingType`: Optional (Inshore/Offshore/Nearshore/Freshwater)

---

### 2. Get All Bookings

**Endpoint**: `GET /api/booking`

**Authentication**: Required (USER, CAPTAIN, ADMIN, SUPERADMIN)

**Description**: Retrieves bookings based on user role with filtering and pagination.

#### Access Control:
- **USER**: Can only see their own bookings
- **CAPTAIN**: Can only see bookings for their boats
- **ADMIN/SUPERADMIN**: Can see all bookings

#### Query Parameters:
```
?page=1
&limit=10
&sortBy=createdAt
&sortOrder=desc
&status=PENDING
&city=Miami
&searchTerm=john
&bookingType=private
&date=2026-03-15
```

#### Query Parameter Details:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Field to sort by (e.g., createdAt, tripDate)
- `sortOrder`: asc or desc
- `status`: Filter by booking status (PENDING, COMPLETE, CANCEL, etc.)
- `city`: Filter by meeting point city
- `searchTerm`: Search in trip name, user name, captain name
- `bookingType`: Filter by type (private/group/all)
- `date`: Filter by specific trip date

#### Request Example:
```http
GET /api/booking?page=1&limit=10&status=PENDING&bookingType=private
Authorization: Bearer <token>
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Bookings retrieved successfully",
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "totalPage": 5
  },
  "data": [
    {
      "id": "booking123",
      "tripDate": "2026-03-15T08:00:00.000Z",
      "status": "PENDING",
      "payFirst": 450,
      "payDue": 1050,
      "groupSize": 4,
      "bookingType": "PRIVATE",
      "user": {
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com"
      },
      "trip": {
        "tripName": "Half Day Offshore",
        "duration": "4 hours",
        "price": 1500
      },
      "boat": {
        "boatType": "Sport Fisher",
        "guests": 6,
        "captain": {
          "firstName": "Captain",
          "lastName": "Mike"
        }
      }
    }
  ]
}
```

#### How It Works:
1. ✅ Authenticates user
2. ✅ Applies role-based filtering
3. ✅ Applies query filters (date, status, city, search)
4. ✅ Paginates results
5. ✅ Returns bookings with trip, boat, and user details

---

### 3. Get Single Booking

**Endpoint**: `GET /api/booking/:bookingId`

**Authentication**: None (Public)

**Description**: Retrieves details of a specific booking by ID.

#### Request Example:
```http
GET /api/booking/67890abcdef123456
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Booking retrieved successfully",
  "data": {
    "id": "67890abcdef123456",
    "userId": "user123",
    "boatId": "boat456",
    "tripId": "trip789",
    "tripDate": "2026-03-15T08:00:00.000Z",
    "payFirst": 450,
    "payDue": 1050,
    "status": "PENDING",
    "groupSize": 4,
    "bookingType": "PRIVATE",
    "isGroupBooking": false,
    "createdAt": "2026-02-15T10:30:00.000Z",
    "updatedAt": "2026-02-15T10:30:00.000Z"
  }
}
```

#### Use Cases:
- View booking details
- Check booking status
- Review payment information

---

### 4. Get My Trips

**Endpoint**: `GET /api/booking/booking/my-booking`

**Authentication**: Required (USER, CAPTAIN)

**Description**: Retrieves user's trips categorized by time (today, upcoming, past).

#### How It Works:
- **USER**: Gets trips they booked
- **CAPTAIN**: Gets trips for their boats

#### Request Example:
```http
GET /api/booking/booking/my-booking
Authorization: Bearer <token>
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Trip retrieved successfully",
  "data": {
    "todayTrips": [
      {
        "id": "booking123",
        "tripDate": "2026-02-16T08:00:00.000Z",
        "status": "PENDING",
        "boat": {
          "boatType": "Sport Fisher",
          "captain": {
            "firstName": "Mike",
            "lastName": "Johnson"
          }
        },
        "trip": {
          "tripName": "Morning Inshore",
          "duration": "4 hours"
        }
      }
    ],
    "upcomingTrips": [
      {
        "id": "booking456",
        "tripDate": "2026-03-15T08:00:00.000Z",
        "status": "CONFIRMED",
        "boat": { /* ... */ }
      }
    ],
    "pastTrips": [
      {
        "id": "booking789",
        "tripDate": "2026-01-20T08:00:00.000Z",
        "status": "COMPLETE",
        "boat": { /* ... */ }
      }
    ]
  }
}
```

#### Trip Categories:
- **todayTrips**: Trips scheduled for today
- **upcomingTrips**: Future trips
- **pastTrips**: Completed or past trips

---

### 5. Update Booking

**Endpoint**: `PUT /api/booking/:id`

**Authentication**: None (Should be protected - potential security issue)

**Description**: Updates booking information.

#### Request Example:
```http
PUT /api/booking/67890abcdef123456
Content-Type: application/json

{
  "status": "CONFIRMED",
  "groupSize": 5,
  "tripDate": "2026-03-16T08:00:00.000Z"
}
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Booking updated successfully",
  "data": {
    "id": "67890abcdef123456",
    "status": "CONFIRMED",
    "groupSize": 5,
    "tripDate": "2026-03-16T08:00:00.000Z",
    "updatedAt": "2026-02-16T12:00:00.000Z"
  }
}
```

#### ⚠️ Security Note:
This endpoint currently has NO authentication middleware. Should be restricted to authorized users only.

---

### 6. Delete Booking

**Endpoint**: `DELETE /api/booking/:id`

**Authentication**: None (Should be protected - potential security issue)

**Description**: Permanently deletes a booking.

#### Request Example:
```http
DELETE /api/booking/67890abcdef123456
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Booking deleted successfully",
  "data": {
    "id": "67890abcdef123456"
  }
}
```

#### ⚠️ Security Note:
This endpoint currently has NO authentication middleware. Should be restricted to ADMIN/SUPERADMIN only.

---

### 7. Cancel Booking

**Endpoint**: `PUT /api/booking/cancel-booking/:bookingId`

**Authentication**: Required (USER, CAPTAIN, ADMIN, SUPERADMIN)

**Description**: Cancels a booking and processes a 90% refund to the customer.

#### How It Works:
1. ✅ Validates booking ID format (24-character hex string)
2. ✅ Retrieves payment record
3. ✅ Fetches Stripe payment intent
4. ✅ Processes 90% refund (10% cancellation fee)
5. ✅ Updates booking status to CANCEL
6. ✅ Sends cancellation emails to customer and captain

#### Request Example:
```http
PUT /api/booking/cancel-booking/67890abcdef123456
Authorization: Bearer <token>
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Booking canceled successfully",
  "data": {
    "booking": {
      "id": "67890abcdef123456",
      "status": "CANCEL"
    },
    "refund": {
      "id": "re_3Abc123Def",
      "amount": 1350,
      "originalAmount": 1500,
      "refundPercentage": 90,
      "cancellationFee": 150,
      "status": "succeeded"
    }
  }
}
```

#### Refund Policy:
- **Refund Amount**: 90% of original payment
- **Cancellation Fee**: 10% of original payment
- **Processing**: Automatic via Stripe

---

### 8. Send Email to Captain

**Endpoint**: `POST /api/booking/send-email-captain/:captainId`

**Authentication**: Required (USER, CAPTAIN)

**Description**: Sends an email message to a captain.

#### Request Example:
```http
POST /api/booking/send-email-captain/captain123456
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "message": "Hi Captain, I have a question about the fishing gear included in the trip. Do you provide rods and bait?"
}
```

#### Request Body Fields:
- `name`: Sender's name (required)
- `email`: Sender's email (required)
- `message`: Message content (required)

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Email sent successfully",
  "data": null
}
```

#### How It Works:
1. ✅ Validates sender and captain exist
2. ✅ Retrieves captain's email
3. ✅ Queues email for delivery
4. ✅ Email sent with sender's details and message

#### Use Cases:
- Ask questions before booking
- Communicate special requests
- Discuss trip details

---

### 9. Captain Calendar

**Endpoint**: `GET /api/booking/calendar`

**Authentication**: Required (CAPTAIN only)

**Description**: Retrieves captain's booking calendar with daily breakdown for a specific month.

#### Query Parameters:
```
?month=3&year=2026
```

- `month`: Month number (1-12) - defaults to current month
- `year`: Year (e.g., 2026) - defaults to current year

#### Request Example:
```http
GET /api/booking/calendar?month=3&year=2026
Authorization: Bearer <token>
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Calendar retrieved successfully",
  "data": {
    "month": 3,
    "year": 2026,
    "totalBookings": 12,
    "totalRevenue": 18750,
    "dailyBreakdown": [
      {
        "date": "2026-03-01",
        "dayOfWeek": "Sunday",
        "bookings": [],
        "totalBookings": 0,
        "totalRevenue": 0
      },
      {
        "date": "2026-03-15",
        "dayOfWeek": "Sunday",
        "bookings": [
          {
            "id": "booking123",
            "tripDate": "2026-03-15T08:00:00.000Z",
            "status": "CONFIRMED",
            "groupSize": 4,
            "payFirst": 450,
            "user": {
              "firstName": "John",
              "lastName": "Doe"
            },
            "trip": {
              "tripName": "Half Day Offshore"
            }
          }
        ],
        "totalBookings": 1,
        "totalRevenue": 1500
      }
    ],
    "statusSummary": {
      "PENDING": 3,
      "CONFIRMED": 7,
      "COMPLETE": 2,
      "CANCEL": 0
    }
  }
}
```

#### How It Works:
1. ✅ Validates captain authentication
2. ✅ Gets month/year from query or uses current
3. ✅ Retrieves all captain's boats
4. ✅ Fetches bookings for the month
5. ✅ Groups bookings by date
6. ✅ Calculates daily and monthly metrics

#### Use Cases:
- View monthly schedule
- Track bookings by date
- Monitor revenue
- Manage availability

---

### 10. Admin Dashboard

**Endpoint**: `GET /api/booking/dashboard`

**Authentication**: Required (ADMIN, SUPERADMIN)

**Description**: Retrieves comprehensive dashboard metrics for administrators.

#### Request Example:
```http
GET /api/booking/dashboard
Authorization: Bearer <token>
```

#### Response Example:
```json
{
  "statusCode": 200,
  "success": true,
  "message": "Dashboard retrieved successfully",
  "data": {
    "tripMetrics": {
      "PENDING": 45,
      "COMPLETE": 230,
      "CANCEL": 12
    },
    "userMetrics": {
      "CAPTAIN": 87,
      "USER": 1543
    },
    "listingRequest": 23
  }
}
```

#### Metrics Provided:

**Trip Metrics:**
- **PENDING**: Bookings awaiting confirmation
- **COMPLETE**: Successfully completed trips
- **CANCEL**: Cancelled bookings

**User Metrics:**
- **CAPTAIN**: Total active captains
- **USER**: Total active users (customers)

**Listing Requests:**
- Number of boats pending approval

#### How It Works:
1. ✅ Validates admin authentication
2. ✅ Aggregates booking statistics by status
3. ✅ Counts users by role
4. ✅ Counts pending boat listings
5. ✅ Returns comprehensive metrics

#### Use Cases:
- Monitor platform activity
- Track business metrics
- Review pending approvals
- Analyze growth trends

---

## Booking Status Flow

```
PENDING → CONFIRMED → COMPLETE
   ↓
CANCEL (with 90% refund)
```

### Status Definitions:
- **PENDING**: Booking created, awaiting confirmation
- **CONFIRMED**: Booking confirmed by captain/system
- **COMPLETE**: Trip completed successfully
- **CANCEL**: Booking cancelled (refund processed)

---

## Payment Types

### Full Payment
- **Amount**: 100% of trip price
- **Usage**: Pay entire amount upfront
- **Benefits**: No remaining balance

### Partial Payment
- **Amount**: 30% of trip price
- **Remaining**: 70% due later
- **Usage**: Reserve with deposit
- **Benefits**: Lower initial cost

---

## Booking Types

### Private Charter (`bookingType: true`)
- Book entire boat exclusively
- Requires authentication
- Payment required upfront
- Immediate confirmation

### Group/Shared Trip (`bookingType: false`)
- Join shared fishing trip
- No authentication required (for inquiries)
- No immediate payment
- Admin follow-up required

---

## Error Handling

### Common Error Responses:

#### 400 Bad Request
```json
{
  "success": false,
  "message": "Trip date is required",
  "errorMessages": [
    {
      "path": "tripDate",
      "message": "Trip date is required"
    }
  ]
}
```

#### 401 Unauthorized
```json
{
  "success": false,
  "message": "Authentication required for boat bookings"
}
```

#### 404 Not Found
```json
{
  "success": false,
  "message": "Booking not found"
}
```

#### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Payment processing failed",
  "errorMessages": [
    {
      "message": "Stripe error: Card declined"
    }
  ]
}
```

---

## Stripe Integration

### Payment Method Creation
Payment methods MUST be created on the frontend using Stripe.js for PCI compliance:

```javascript
// Frontend example (React/Next.js with Stripe.js)
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

const stripe = useStripe();
const elements = useElements();

// Create payment method
const { paymentMethod, error } = await stripe.createPaymentMethod({
  type: 'card',
  card: elements.getElement(CardElement),
  billing_details: {
    name: 'John Doe',
    email: 'john@example.com'
  }
});

// Send paymentMethod.id to backend
const response = await fetch('/api/booking', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    boatId: 'boat123',
    tripId: 'trip456',
    paymentMethodId: paymentMethod.id, // Send this
    tripDate: '2026-03-15',
    amount: 'full'
  })
});
```

### Why Frontend Payment Method Creation?
- **Security**: Card details never touch your server
- **PCI Compliance**: Stripe handles sensitive data
- **Best Practice**: Industry standard approach

---

## Email Notifications

### Automated Emails Sent:

1. **Booking Confirmation** (Customer)
   - Sent when: Booking created successfully
   - Contains: Trip details, payment info, captain contact

2. **Booking Notification** (Captain)
   - Sent when: New booking received
   - Contains: Customer details, trip date, payment status

3. **Group Trip Inquiry** (Admin)
   - Sent when: Group inquiry submitted
   - Contains: Customer info, location, dates, preferences

4. **Cancellation Notification** (Customer)
   - Sent when: Booking cancelled
   - Contains: Refund details, cancellation policy

5. **Cancellation Notification** (Captain)
   - Sent when: Booking cancelled
   - Contains: Booking details, customer info

---

## Security Recommendations

### ⚠️ Current Issues:
1. **Update Booking** endpoint has no authentication
2. **Delete Booking** endpoint has no authentication
3. **Get Single Booking** is public (may expose sensitive data)

### 🔒 Recommended Fixes:
```typescript
// Add authentication to update endpoint
router.put(
  "/:id",
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  validateRequest(BookingValidation.updateBookingValidationSchema),
  BookingControllers.updateBooking,
);

// Add authentication to delete endpoint
router.delete(
  "/:id",
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  BookingControllers.deleteBooking,
);

// Add authentication to single booking
router.get(
  "/:bookingId",
  auth(UserRoleEnum.USER, UserRoleEnum.CAPTAIN, UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  BookingControllers.getSingleBooking
);
```

---

## Testing Examples

### Test Private Booking (cURL)
```bash
curl -X POST http://localhost:5000/api/booking \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "boatId": "67890abcdef123456",
    "tripId": "12345tripid67890",
    "tripDate": "2026-03-15T08:00:00.000Z",
    "amount": "full",
    "paymentMethodId": "pm_1RfDyDPs8mVJ1TARNsnVcK3A",
    "groupSize": 4,
    "bookingType": true
  }'
```

### Test Group Inquiry (cURL) - No Authentication
```bash
# Note: No Authorization header required for group inquiries
curl -X POST http://localhost:5000/api/booking \
  -H "Content-Type: application/json" \
  -d '{
    "bookingType": false,
    "where": "Miami Beach",
    "date": "2026-04-20",
    "groupSize": 6,
    "memberInfo": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phoneNumber": "+1234567890",
      "fishingType": "Offshore",
      "targetSpecies": "Marlin, Tuna"
    }
  }'
```

### Test Cancel Booking (cURL)
```bash
curl -X PUT http://localhost:5000/api/booking/cancel-booking/67890abcdef123456 \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Best Practices

### For Developers:
1. Always create payment methods on frontend with Stripe.js
2. Validate dates before sending to API
3. Handle errors gracefully with user-friendly messages
4. Store booking IDs for future reference
5. Implement proper loading states during payment

### For API Users:
1. Always include Authorization header for protected endpoints
2. Use valid MongoDB ObjectIDs (24 hex characters)
3. Format dates as ISO 8601 strings
4. Test in Stripe test mode before going live
5. Implement webhook handlers for payment confirmations

---

## Webhook Support

The API supports Stripe webhooks for payment events. Webhook endpoint:

**POST** `/api/payment/webhook`

Handles events:
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

---

## Rate Limiting

Consider implementing rate limiting on:
- Booking creation (prevent spam)
- Email sending (prevent abuse)
- Calendar requests (reduce server load)

---

## Summary

### ✅ Working Well:
- Payment processing with Stripe
- Role-based access control
- Email notifications
- Booking management
- Calendar functionality
- Admin dashboard metrics
- Refund processing
- Group inquiries

### ⚠️ Needs Attention:
- Update endpoint lacks authentication
- Delete endpoint lacks authentication
- Single booking endpoint is public
- No rate limiting
- No booking validation before updates

### 🎯 Key Features:
1. Flexible booking system (private vs group)
2. Partial and full payment options
3. Automatic email notifications
4. 90% refund policy
5. Captain calendar management
6. Admin analytics dashboard
7. Secure Stripe integration
8. Role-based access control

---

## Support

For issues or questions:
- Email: support@fishingtripper.com
- Documentation: See related docs in `/api/docs/`
- Stripe Dashboard: https://dashboard.stripe.com

---

**Last Updated**: February 16, 2026
**API Version**: 1.0
**Documentation Version**: 1.0
