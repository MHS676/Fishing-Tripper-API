export interface I_CancelMembershipMailBodyPayload {
  siteUrl: string;
}
export const cancelMembershipMailForCaptain = (
  payload: I_CancelMembershipMailBodyPayload,
) => {
  const emailBody = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Boat Successfully Deleted - Fishing Tripper</title>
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
            color: black !important;
            padding: 00px 10px;
            text-align: center;
        }
        .header h1 {
            margin: 0;
            font-size: 28px;
            font-weight: 700;
        }
        .content {
            padding: 40px 30px;
        }
        .success-box {
            background-color: #fcdcdc;
            border: 1px solid #a31616;
            border-radius: 6px;
            padding: 20px;
            margin-bottom: 30px;
            text-align: center;
        }
        .success-title {
            color: #e20000;
            font-weight: 600;
            font-size: 20px;
            margin: 0 0 10px 0;
        }
        .success-text {
            color: #e20000;
            margin: 0;
            font-size: 16px;
        }
        .info-section {
            background-color: #f1f5f9;
            border-radius: 6px;
            padding: 25px;
            margin: 25px 0;
        }
        .info-title {
            color: #1e293b;
            font-weight: 600;
            font-size: 18px;
            margin: 0 0 15px 0;
        }
        .info-text {
            color: #475569;
            margin: 0 0 15px 0;
        }
        .info-text:last-child {
            margin-bottom: 0;
        }
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            color: white;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 6px;
            font-weight: 600;
            font-size: 16px;
            margin: 25px 0;
            text-align: center;
        }
        .footer {
            background-color: #f8fafc;
            padding: 30px;
            text-align: center;
            border-top: 1px solid #e2e8f0;
        }
        .footer-text {
            color: #64748b;
            font-size: 14px;
            margin: 0;
        }
        .brand {
            color: #f59e0b;
            font-weight: 700;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img
              src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png"
              alt="Fishing Tripper Logo"
              style="height: 150px; width: auto; margin-bottom: 10px;"
            />
            <p class="hero-subtitle">Your membership is cancelled</p>
        </div>
        
        <div class="content">
                    
            <div class="info-section">
                <h3 class="info-title">Account Status Update</h3>
                <p class="info-text">
                    Your captain account has been converted to a regular user account. This means:
                </p>
                <p class="info-text">
                    ✓ You can still browse and book fishing trips<br>
                    ✓ Your account and profile remain active<br>
                    ✗ You can no longer list boats or receive bookings
                </p>
                <p class="info-text">
                    If you want to become a captain again in the future, you can always list a new boat through your account dashboard.
                </p>
            </div>
            
            <div style="text-align: center;">
                <a href="${payload.siteUrl}" class="cta-button">
                    Browse Fishing Trips
                </a>
            </div>
            
            <p style="color: #475569; margin: 25px 0; text-align: center;">
                Thank you for being part of the Fishing Tripper community. We hope to see you back as a captain soon!
            </p>
        </div>
        
        <div class="footer">
            <p class="footer-text">
                <span class="brand">Fishing Tripper</span><br>
                Experience Fishing Like Never Before
            </p>
        </div>
    </div>
</body>
</html>
  `;

  return emailBody;
};
