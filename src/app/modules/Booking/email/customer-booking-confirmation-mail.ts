import type { Trips } from '@prisma/client';

export interface I_CustomerMailBodyPayload {
  customerName: string;
  tripInformation: Trips | null;
  dashboardUrl: string;
}
export const bookingNotificationEmailBodyForCustomer = (
  payload: I_CustomerMailBodyPayload,
) => {
  const emailBody = `<!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Booking Confirmed - Fishing Tripper</title>
    <style>
      body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background-color: #f8fafc;
          line-height: 1.6;
      }
      .container {
          max-width: 600px;
          margin: 0 auto;
          background-color: #ffffff;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }
      .header {
          
          color: black !important;
          padding: 00px 15px;
          text-align: center;
      }
      .header h1 {
          margin: 0;
          font-size: 28px;
          font-weight: 700;
      }
      .header p {
          margin: 10px 0 0 0;
          font-size: 16px;
          opacity: 0.9;
      }
      .content {
          padding: 40px 30px;
      }
      .greeting {
          font-size: 18px;
          color: #1f2937;
          margin-bottom: 20px;
      }
      .confirmation-box {
          background-color: #e6eeff;
          border: 2px solid #6fbcff;
          border-radius: 8px;
          padding: 20px;
          margin: 25px 0;
          text-align: center;
      }
      .confirmation-box h2 {
          color: #2563eb;
          margin: 0 0 10px 0;
          font-size: 20px;
      }
      .booking-id {
          font-family: 'Courier New', monospace;
          font-size: 16px;
          font-weight: bold;
          color: #374151;
          background-color: #f3f4f6;
          padding: 8px 12px;
          border-radius: 4px;
          display: inline-block;
          margin-top: 10px;
      }
      .trip-details {
          background-color: #f8fafc;
          border-radius: 8px;
          padding: 25px;
          margin: 25px 0;
      }
      .trip-details h3 {
          color: #1f2937;
          margin: 0 0 20px 0;
          font-size: 18px;
          border-bottom: 2px solid #ff9500;
          padding-bottom: 10px;
      }
      .detail-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px 0;
          border-bottom: 1px solid #e5e7eb;
      }
      .detail-row:last-child {
          border-bottom: none;
      }
      .detail-label {
          font-weight: 600;
          color: #374151;
      }
      .detail-value {
          color: #1f2937;
          text-align: right;
      }


      .cta-button {
          display: inline-block;
          background-color: #ff9500;
          color: white;
          text-decoration: none;
          padding: 14px 28px;
          border-radius: 6px;
          font-weight: 600;
          font-size: 16px;
          margin: 20px 0;
          text-align: center;
      }
      .cta-button:hover {
          background-color: #ea8500;
      }
      .footer {
          background-color: #f8fafc;
          padding: 30px;
          text-align: center;
          border-top: 1px solid #e5e7eb;
      }
      .footer p {
          margin: 5px 0;
          color: #6b7280;
          font-size: 14px;
      }
      .contact-info {
          margin: 20px 0;
          padding: 20px;
          background-color: #f8fafc;
          border-radius: 8px;
      }
      .contact-info h3 {
          color: #1f2937;
          margin: 0 0 15px 0;
          font-size: 16px;
      }
      .contact-info p {
          margin: 5px 0;
          color: #4b5563;
      }
      @media (max-width: 600px) {
          .container {
              margin: 0;
              box-shadow: none;
          }
          .header, .content, .footer {
              padding: 20px;
          }
          .detail-row {
              flex-direction: column;
              align-items: flex-start;
          }
          .detail-value {
              text-align: left;
              margin-top: 5px;
          }
      }
    </style>
  </head>
  <body>
    <div class="container">
      <!-- Header -->
      <div class="header">
        <img
          src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png"
          alt="Fishing Tripper Logo"
          style="height: 150px; width: auto; margin-bottom: 10px;"
        />
        <p>Your fishing adventure awaits!</p>
      </div>

      <!-- Main Content -->
      <div class="content">
        <div class="greeting">Hello ${payload.customerName},</div>

        <p>
          Thank you for booking with Fishing Tripper! We're excited to confirm
          that your fishing trip has been successfully reserved.
        </p>

        <!-- Confirmation Box -->
        <div class="confirmation-box">
          <h2>📣 Booking Confirmed!</h2>
          <p>Your reservation is secured and the captain has been notified.</p>
          <div class="booking-id">Booking ID: ${payload?.tripInformation ? payload.tripInformation?.id : 'N/A'}</div>
        </div>

        <!-- Trip Details -->
        <div class="trip-details">
          <h3>🚤 Your Trip Details</h3>

          <div class="detail-row">
            <span class="detail-label">Trip Name:</span>
            <span class="detail-value">${payload.tripInformation ? payload.tripInformation?.tripName : 'N/A'}</span>
          </div>

          <div class="detail-row">
            <span class="detail-label">Date:</span>
              ${payload?.tripInformation && payload.tripInformation.tripDays.map(day => `<span class="info-value"></span>${day}</span>`).join(', ')}
            
          </div>

          <div class="detail-row">
            <span class="detail-label">Duration:</span>
            <span class="detail-value">${payload ? payload?.tripInformation?.duration : 'N/A'} hour(s)</span>
          </div>
        
        </div>
        <div style="text-align: center;">
          <a href="${payload.dashboardUrl}" class="cta-button">View My Booking</a>
        </div>
      </div>
    </div>
  </body>
</html>
  `;

  return emailBody;
};
