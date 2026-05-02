/**
 * Email template for notifying admin when a customer signs up for a shared trip
 *
 * @format
 */

export interface SharedTripSignupNotificationData {
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  tripName?: string;
  tripDate?: string;
  location?: string;
  groupSize?: number;
  specialRequests?: string;
  signupDate: string;
}

export const sharedTripSignupNotificationEmail = (
  data: SharedTripSignupNotificationData,
): string => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Shared Trip Signup</title>
  <style>
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      background-color: #f4f6f8;
    }
    .container {
      background-color: #ffffff;
      border-radius: 10px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      padding: 30px;
      margin: 20px 0;
    }
    .header {
      background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
      color: white;
      padding: 25px;
      border-radius: 8px 8px 0 0;
      text-align: center;
      margin: -30px -30px 25px -30px;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
    }
    .badge {
      display: inline-block;
      background-color: #10b981;
      color: white;
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
      margin-top: 10px;
    }
    .details {
      background-color: #f0fdfa;
      border-left: 4px solid #14b8a6;
      padding: 20px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .details h3 {
      margin-top: 0;
      color: #0f766e;
      font-size: 16px;
    }
    .details-row {
      display: flex;
      padding: 8px 0;
      border-bottom: 1px solid #ccfbf1;
    }
    .details-row:last-child {
      border-bottom: none;
    }
    .details-label {
      font-weight: 600;
      color: #115e59;
      min-width: 140px;
    }
    .details-value {
      color: #134e4a;
    }
    .trip-details {
      background-color: #fef3c7;
      border-left: 4px solid #f59e0b;
      padding: 20px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .trip-details h3 {
      margin-top: 0;
      color: #92400e;
      font-size: 16px;
    }
    .action-section {
      text-align: center;
      margin: 25px 0;
      padding: 20px;
      background-color: #f8fafc;
      border-radius: 8px;
    }
    .btn {
      display: inline-block;
      padding: 12px 30px;
      background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%);
      color: white;
      text-decoration: none;
      border-radius: 6px;
      font-weight: 600;
      margin: 5px;
      transition: transform 0.2s;
    }
    .btn:hover {
      transform: translateY(-2px);
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      font-size: 12px;
      color: #6b7280;
    }
    .highlight-box {
      background-color: #dbeafe;
      border: 2px solid #3b82f6;
      border-radius: 8px;
      padding: 15px;
      margin: 20px 0;
      text-align: center;
    }
    .highlight-box p {
      margin: 5px 0;
      font-size: 14px;
      color: #1e40af;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎣 New Shared Trip Signup</h1>
      <span class="badge">New Booking</span>
    </div>

    <p>Hello Tom,</p>
    
    <p>A customer has signed up for a shared fishing trip. Please review the details below and follow up as needed.</p>

    <div class="details">
      <h3>👤 Customer Information</h3>
      <div class="details-row">
        <span class="details-label">Name:</span>
        <span class="details-value"><strong>${data.customerName}</strong></span>
      </div>
      <div class="details-row">
        <span class="details-label">📧 Email:</span>
        <span class="details-value"><a href="mailto:${data.customerEmail}">${data.customerEmail}</a></span>
      </div>
      ${
        data.customerPhone
          ? `
      <div class="details-row">
        <span class="details-label">📱 Phone:</span>
        <span class="details-value"><a href="tel:${data.customerPhone}">${data.customerPhone}</a></span>
      </div>
      `
          : ""
      }
      <div class="details-row">
        <span class="details-label">🕒 Signed Up:</span>
        <span class="details-value">${data.signupDate}</span>
      </div>
    </div>

    ${
      data.tripName || data.tripDate || data.location || data.groupSize
        ? `
    <div class="trip-details">
      <h3>🚤 Trip Details</h3>
      ${
        data.tripName
          ? `
      <div class="details-row">
        <span class="details-label">Trip Name:</span>
        <span class="details-value"><strong>${data.tripName}</strong></span>
      </div>
      `
          : ""
      }
      ${
        data.tripDate
          ? `
      <div class="details-row">
        <span class="details-label">📅 Trip Date:</span>
        <span class="details-value">${data.tripDate}</span>
      </div>
      `
          : ""
      }
      ${
        data.location
          ? `
      <div class="details-row">
        <span class="details-label">📍 Location:</span>
        <span class="details-value">${data.location}</span>
      </div>
      `
          : ""
      }
      ${
        data.groupSize
          ? `
      <div class="details-row">
        <span class="details-label">👥 Group Size:</span>
        <span class="details-value">${data.groupSize} ${data.groupSize === 1 ? "person" : "people"}</span>
      </div>
      `
          : ""
      }
    </div>
    `
        : ""
    }

    ${
      data.specialRequests
        ? `
    <div class="highlight-box">
      <p><strong>💬 Special Requests:</strong></p>
      <p>${data.specialRequests}</p>
    </div>
    `
        : ""
    }

    <div class="action-section">
      <p style="margin-top: 0; color: #4b5563;"><strong>Review this booking in your admin dashboard:</strong></p>
      <a href="${process.env.BASE_URL_CLIENT || process.env.PROD_BASE_URL_CLIENT}/dashboard/admin/bookings" class="btn">
        View Booking Details
      </a>
    </div>

    <div class="footer">
      <p>
        <strong>Fishing Tripper Admin Portal</strong><br>
        22-25 Portman Close, London, W1H 6BS, United Kingdom<br>
        © ${new Date().getFullYear()} Fishing Tripper. All rights reserved.
      </p>
    </div>
  </div>
</body>
</html>
  `;
};
