export interface I_CaptainBookingConfirmationPayload {
  captainFirstName: string;
  charterName: string;
  tripDate: string;
  startTime: string;
  tripDuration: string;
  meetingLocation: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

export const captainBookingConfirmationEmailBody = (
  payload: I_CaptainBookingConfirmationPayload,
) => {
  const emailBody = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>FishingTripper booking confirmed 🎣</title>
    <style>
      body {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background-color: #f8fafc;
          line-height: 1.6;
          color: #1e293b;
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
          color: #1e293b;
          padding: 24px 24px;
          text-align: center;
      }
      .hero-title {
          font-size: 24px;
          font-weight: bold;
          margin: 0 0 16px 0;
          color: #1e293b;
      }
      .content {
          padding: 32px 24px;
      }
      .greeting {
          font-size: 16px;
          margin-bottom: 24px;
          color: #1e293b;
      }
      .intro-text {
          font-size: 16px;
          margin-bottom: 32px;
          color: #1e293b;
      }
      .section-divider {
          margin: 32px 0;
          text-align: center;
          color: #64748b;
          font-size: 18px;
      }
      .section {
          margin-bottom: 32px;
      }
      .section-title {
          font-size: 18px;
          font-weight: 600;
          color: #1e293b;
          margin: 0 0 16px 0;
          display: flex;
          align-items: center;
      }
      .section-title .emoji {
          margin-right: 8px;
      }
      .info-grid {
          display: grid;
          gap: 8px;
      }
      .info-row {
          display: grid;
          grid-template-columns: 1fr 2fr;
          padding: 8px 0;
          border-bottom: 1px solid #f1f5f9;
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
      }
      .payment-section {
          background-color: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 20px;
          margin: 24px 0;
      }
      .bullet-list {
          margin: 16px 0;
          padding-left: 0;
      }
      .bullet-list li {
          list-style: none;
          margin: 8px 0;
          position: relative;
          padding-left: 20px;
      }
      .bullet-list li:before {
          content: "•";
          color: #64748b;
          font-weight: bold;
          position: absolute;
          left: 0;
      }
      .contact-info {
          background-color: #fef3c7;
          border: 1px solid #fbbf24;
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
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
      .signature {
          margin-top: 32px;
          font-size: 16px;
      }
      .signature-name {
          font-weight: 600;
          color: #1e293b;
      }
      .signature-company {
          color: #64748b;
      }
      .signature-url {
          color: #3b82f6;
          text-decoration: none;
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
              grid-template-columns: 1fr;
              gap: 4px;
          }
      }
    </style>
  </head>
  <body>
    <div class="email-container">
      <!-- Hero Section -->
      <div class="hero-section">
        <h1 class="hero-title">FishingTripper booking confirmed 🎣</h1>
      </div>

      <!-- Main Content -->
      <div class="content">
        <div class="greeting">
          Hi ${payload.captainFirstName},
        </div>
        
        <div class="intro-text">
          You've received a new booking through FishingTripper — the trip is now confirmed.
        </div>

        <div class="intro-text">
          Here are the details:
        </div>

        <div class="section-divider">⸻</div>

        <!-- Trip Details Section -->
        <div class="section">
          <h2 class="section-title">
            <span class="emoji">🎣</span>
            Trip details
          </h2>
          
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Charter:</span>
              <span class="info-value">${payload.charterName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Trip type:</span>
              <span class="info-value">Private charter</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date:</span>
              <span class="info-value">${payload.tripDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Start time:</span>
              <span class="info-value">${payload.startTime}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Duration:</span>
              <span class="info-value">${payload.tripDuration}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Meeting location:</span>
              <span class="info-value">${payload.meetingLocation}</span>
            </div>
          </div>
        </div>

        <div class="section-divider">⸻</div>

        <!-- Customer Details Section -->
        <div class="section">
          <h2 class="section-title">
            <span class="emoji">👤</span>
            Customer details
          </h2>
          
          <div class="info-grid">
            <div class="info-row">
              <span class="info-label">Name:</span>
              <span class="info-value">${payload.customerName}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Phone:</span>
              <span class="info-value">${payload.customerPhone}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Email:</span>
              <span class="info-value">${payload.customerEmail}</span>
            </div>
          </div>
        </div>

        <p style="margin: 16px 0; color: #64748b;">
          Please feel free to contact the customer directly if you need to confirm meeting arrangements, tackle, or any pre-trip details.
        </p>

        <div class="section-divider">⸻</div>

        <!-- Payment & Payout Section -->
        <div class="section">
          <h2 class="section-title">
            <span class="emoji">💳</span>
            Payment & payout
          </h2>
          
          <ul class="bullet-list">
            <li>The customer has paid in full at the time of booking</li>
            <li>Your payout will be released after the trip has been completed, in line with FishingTripper's payout policy</li>
            <li>No action is required from you to receive payment</li>
          </ul>
        </div>

        <div class="section-divider">⸻</div>

        <!-- Changes & Cancellations Section -->
        <div class="section">
          <h2 class="section-title">
            <span class="emoji">🔄</span>
            Changes, cancellations, or weather issues
          </h2>
          
          <p style="margin-bottom: 16px;">
            If you need to make any changes to this trip (including weather-related cancellations), please:
          </p>
          
          <ul class="bullet-list">
            <li>Log in to your FishingTripper account to manage the booking</li>
            <li>Or contact us at tom@fishingtripper.com as soon as possible</li>
          </ul>

          <p style="margin-top: 16px; color: #64748b;">
            Please avoid cancelling directly with the customer without notifying us, so we can ensure payments and refunds are handled correctly.
          </p>
        </div>

        <div class="section-divider">⸻</div>

        <p style="margin: 24px 0;">
          Thanks for working with FishingTripper — we appreciate having you on the platform and wish you and your guests a great trip on the water.
        </p>

        <div class="signature">
          <p style="margin: 8px 0;">Tight lines 🎣</p>
          <p class="signature-name" style="margin: 8px 0;">Tom</p>
          <p class="signature-company" style="margin: 4px 0;">FishingTripper</p>
          <a href="https://fishingtripper.com" class="signature-url" style="margin: 4px 0; display: block;">https://fishingtripper.com</a>
        </div>
      </div>
    </div>
  </body>
</html>`;

  return emailBody;
};