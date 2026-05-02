import type { Trips } from '@prisma/client';

export interface I_MailBodyPayload {
  tripInformation: Trips | null;
  customerInformation: {
    name: string;
    email: string;
    phoneNumber: string;
  };
  dashboardUrl: string;
}
export const bookingNotificationEmailBodyForCaptain = (
  payload: I_MailBodyPayload,
) => {
  const emailBody = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Trip Booking - Fishing Tripper</title>
    <style>
      body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background-color: #f8fafc;
          line-height: 1.6;
      }
      .email-container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }
      .header {
          background-color: #ffffff;
          padding: 24px;
          text-align: center;
          border-bottom: 1px solid #e2e8f0;
      }
      .logo {
          font-size: 24px;
          font-weight: bold;
          color: #1e293b;
          margin: 0;
      }
      .hero-section {
          
          color: white;
          padding: 0px 24px;
          text-align: center;
      }
    
      .hero-subtitle {
          font-size: 16px;
          opacity: 0.9;
          margin-bottom: 10px;
          color: black !important;
      }
      .content {
          padding: 32px 24px;
      }
      .booking-card {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
      }
      .booking-title {
          font-size: 20px;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 16px 0;
      }
      .info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid #e2e8f0;
      }
      .info-row:last-child {
          border-bottom: none;
      }
      .info-label {
          font-weight: 600;
          color: #475569;
      }
      .info-value {
          color: #1e293b;
          text-align: right;
      }
      .user-section {
          background-color: #fff7ed;
          border: 1px solid #fed7aa;
          border-radius: 8px;
          padding: 24px;
          margin-bottom: 24px;
      }
      .user-title {
          font-size: 18px;
          font-weight: 600;
          color: #ea580c;
          margin: 0 0 16px 0;
      }
      .cta-button {
          display: inline-block;
          background-color: #f97316;
          color: white;
          text-decoration: none;
          padding: 12px 24px;
          border-radius: 6px;
          font-weight: 600;
          text-align: center;
          margin: 16px 0;
      }
      .cta-button:hover {
          background-color: #ea580c;
      }
      .footer {
          background-color: #1e293b;
          color: #94a3b8;
          padding: 24px;
          text-align: center;
          font-size: 14px;
      }
      .footer-logo {
          color: #f97316;
          font-weight: bold;
          margin-bottom: 8px;
      }
      @media only screen and (max-width: 600px) {
          .email-container {
              width: 100% !important;
          }
          .content {
              padding: 24px 16px;
          }
          .hero-section {
              padding: 24px 16px;
          }
          .info-row {
              flex-direction: column;
              align-items: flex-start;
          }
          .info-value {
              text-align: left;
              margin-top: 4px;
          }
      }
    </style>
  </head>
  <body>
    <div class="email-container">
      <!-- Hero Section -->
      <div class="hero-section">
        <img
          src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png"
          alt="Fishing Tripper Logo"
          style="height: 150px; width: auto; margin-bottom: 12px; display: block; margin-left: auto; margin-right: auto;"
        />
        <p class="hero-subtitle">You have a new trip booking</p>
      </div>

      <!-- Main Content -->
      <div class="content">
        <!-- Trip Information -->
        <div class="booking-card">
          <h2 class="booking-title">Trip Details</h2>
          <div class="info-row">
            <span class="info-label">Trip Title:</span>
            <span class="info-value">${payload?.tripInformation && payload.tripInformation.tripName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Date:</span>
            ${payload?.tripInformation && payload.tripInformation.tripDays.map(day => `<span class="info-value">${day}</span>`).join(', ')}
            
          </div>

          <div class="info-row">
            <span class="info-label">Duration:</span>
            <span class="info-value">${payload?.tripInformation && payload.tripInformation.duration}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Location:</span>
            <span class="info-value">${payload?.tripInformation && payload.tripInformation.fishingLocation}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Number of Guests:</span>
            <span class="info-value">5 peoples</span>
          </div>
        </div>

        <!-- Customer Information -->
        <div class="user-section">
          <h2 class="user-title">Customer Information</h2>
          <div class="info-row">
            <span class="info-label">Name:</span>
            <span class="info-value">${payload.customerInformation.name}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email:</span>
            <span class="info-value">${payload.customerInformation.email}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Phone:</span>
            <span class="info-value">${payload.customerInformation.phoneNumber ?? 'N/A'}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Booking ID:</span>
            <span class="info-value">${payload?.tripInformation && payload.tripInformation.id}</span>
          </div>
        </div>

        <!-- Call to Action -->
        <div style="text-align: center;">
          <a href="${payload.dashboardUrl}" class="cta-button">View in Dashboard</a>
        </div>

        <p style="color: #64748b; font-size: 14px; margin-top: 24px;">
          Please review the booking details and contact the customer if you need
          any additional information. You can manage this booking through your
          captain dashboard.
        </p>
      </div>
    </div>
  </body>
</html>`;

  return emailBody;
};
