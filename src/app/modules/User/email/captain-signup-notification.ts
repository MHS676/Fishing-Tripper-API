/**
 * Email template for notifying admin when a new captain signs up
 *
 * @format
 */

export interface CaptainSignupNotificationData {
  captainName: string;
  captainEmail: string;
  captainPhone?: string;
  registeredAt: string;
}

export const captainSignupNotificationEmail = (
  data: CaptainSignupNotificationData,
): string => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>New Captain Registration</title>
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
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
      background-color: #f8fafc;
      border-left: 4px solid #667eea;
      padding: 20px;
      margin: 20px 0;
      border-radius: 4px;
    }
    .details-row {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #e5e7eb;
    }
    .details-row:last-child {
      border-bottom: none;
    }
    .details-label {
      font-weight: 600;
      color: #4b5563;
      min-width: 140px;
    }
    .details-value {
      color: #1f2937;
    }
    .action-section {
      background-color: #fef3c7;
      border: 2px solid #f59e0b;
      border-radius: 8px;
      padding: 20px;
      margin: 25px 0;
      text-align: center;
    }
    .action-section h3 {
      margin-top: 0;
      color: #92400e;
      font-size: 18px;
    }
    .action-section p {
      margin-bottom: 20px;
      color: #78350f;
    }
    .btn {
      display: inline-block;
      padding: 12px 30px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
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
    .btn-secondary {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      font-size: 12px;
      color: #6b7280;
    }
    .note {
      background-color: #e0f2fe;
      border-left: 4px solid #0284c7;
      padding: 15px;
      margin: 20px 0;
      border-radius: 4px;
      font-size: 14px;
      color: #0c4a6e;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎣 New Captain Registration</h1>
      <span class="badge">Action Required</span>
    </div>

    <p>Hello Tom,</p>
    
    <p>A new captain has registered on Fishing Tripper and is awaiting verification and approval.</p>

    <div class="details">
      <div class="details-row">
        <span class="details-label">👤 Captain Name:</span>
        <span class="details-value"><strong>${data.captainName}</strong></span>
      </div>
      <div class="details-row">
        <span class="details-label">📧 Email:</span>
        <span class="details-value"><a href="mailto:${data.captainEmail}">${data.captainEmail}</a></span>
      </div>
      ${
        data.captainPhone
          ? `
      <div class="details-row">
        <span class="details-label">📱 Phone:</span>
        <span class="details-value"><a href="tel:${data.captainPhone}">${data.captainPhone}</a></span>
      </div>
      `
          : ""
      }
      <div class="details-row">
        <span class="details-label">🕒 Registered At:</span>
        <span class="details-value">${data.registeredAt}</span>
      </div>
    </div>

    <div class="action-section">
      <h3>⚠️ Action Required</h3>
      <p>Please review this captain's profile and verify their credentials before approving their account.</p>
      <a href="${process.env.BASE_URL_CLIENT || process.env.PROD_BASE_URL_CLIENT}/dashboard/admin/captains" class="btn">
        Review Captain Profile
      </a>
    </div>

    <div class="note">
      <strong>📋 Next Steps:</strong>
      <ul style="margin: 10px 0; padding-left: 20px;">
        <li>Verify captain's credentials and documentation</li>
        <li>Check their fishing licenses and certifications</li>
        <li>Review their boat information (if provided)</li>
        <li>Approve or reject the registration</li>
      </ul>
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
