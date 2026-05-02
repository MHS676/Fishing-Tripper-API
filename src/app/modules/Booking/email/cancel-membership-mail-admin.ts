export const cancelMembershipMailForAdmin = (payload: {
  captainName: string;
  captainEmail: string;
}) => {
  const currYear = new Date().getFullYear();
  const emailBody = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Captain Membership Cancelled - Fishing Tripper</title>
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
          overflow: hidden;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      }
      .header {
          padding: 0px 20px;
          text-align: center;
          color: black !important;
      }
      .header h1 {
          color: #ffffff;
          margin: 0;
          font-size: 24px;
          font-weight: 600;
      }
      .content {
          padding: 40px;
      }
      .alert-box {
          background-color: #fef3c7;
          border-left: 4px solid #f59e0b;
          padding: 16px 20px;
          margin-bottom: 30px;
          border-radius: 4px;
      }
      .alert-box h2 {
          color: #92400e;
          margin: 0 0 8px 0;
          font-size: 18px;
          font-weight: 600;
      }
      .alert-box p {
          color: #78350f;
          margin: 0;
          font-size: 14px;
      }
      .captain-info {
          background-color: #f8fafc;
          padding: 20px;
          border-radius: 6px;
          margin: 20px 0;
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
          color: #374151;
      }
      .info-value {
          color: #6b7280;
      }
      .footer {
          background-color: #f8fafc;
          padding: 20px 40px;
          text-align: center;
          border-top: 1px solid #e2e8f0;
      }
      .footer p {
          margin: 0;
          color: #6b7280;
          font-size: 14px;
      }
      .brand {
          color: #f59e0b;
          font-weight: 600;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <img
          src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png"
          alt="Fishing Tripper"
          style="height: 150px; width: auto; margin-bottom: 10px;"
        />
        <p>Captain Membership Cancelled</p>
      </div>

      <div class="content">
        <div class="alert-box">
          <h2>Membership Cancellation Alert</h2>
          <p>
            A captain has cancelled their membership and is no longer offering
            boat charters.
          </p>
        </div>

        <p>Hello Admin,</p>

        <p>
          This is to notify you that a captain has chosen to cancel their
          membership on <span class="brand">Fishing Tripper</span>.
        </p>

        <div class="captain-info">
          <div class="info-row">
            <span class="info-label">Captain Name:</span>
            <span class="info-value">${payload.captainName}</span>
          </div>
          <div class="info-row">
            <span class="info-label">Email Address:</span>
            <span class="info-value">${payload.captainEmail}</span>
          </div>
          
        </div>

        <p>
          The captain's account has been updated and they will no longer have
          access to captain features.
        </p>

        <p>
          Best regards,<br />
          <span class="brand">Fishing Tripper</span> System
        </p>
      </div>

      <div class="footer">
        <p>&copy; ${currYear} Fishing Tripper. All rights reserved.</p>
      </div>
    </div>
  </body>
</html>
  `;

  return emailBody;
};
