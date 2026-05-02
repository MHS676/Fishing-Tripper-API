export const sendEmailBodyToCaptain = (
  name: string,
  email: string,
  message: string,
) => {
  const emailBody = `
    <html>
      <head>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background-color: #2a5c8d;
            color: white;
            padding: 20px;
            text-align: center;
            border-radius: 5px 5px 0 0;
          }
          .content {
            padding: 20px;
            background-color: #f9f9f9;
            border-radius: 0 0 5px 5px;
            border: 1px solid #e1e1e1;
          }
          .message-box {
            background-color: white;
            border-left: 4px solid #2a5c8d;
            padding: 15px;
            margin: 15px 0;
          }
          .footer {
            margin-top: 20px;
            font-size: 0.9em;
            color: #777;
            text-align: center;
          }
          .button {
            display: inline-block;
            padding: 10px 20px;
            background-color: #2a5c8d;
            color: white;
            text-decoration: none;
            border-radius: 4px;
            margin-top: 15px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h2 style="margin:0;">New Customer Message</h2>
          <p style="margin:0; opacity:0.8;">FishingTripper Booking</p>
        </div>
        
        <div class="content">
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
          
          <div class="message-box">
            <p style="margin-top:0;"><strong>Message:</strong></p>
            <p>${message.replace(/\n/g, '<br>')}</p>
          </div>
          
          <div class="footer">
            <p>Please respond within 24 hours for best customer service.</p>
            <p>Sent via FishingTripper System</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return emailBody;
};

export const emailBodyOfUserBookingConfirmation = (
  date: string,
  time: string,
  captain: any,
  meetingPoint: any,
  bookingId: string,
  receiptUrl: string,
  user: any,
): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Fishing Trip Confirmation</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #f2f4f7; font-family: 'Segoe UI', sans-serif;">
      <div style="max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.1); overflow: hidden;">
        <div style="background-color: #0077b6; color: #ffffff; padding: 20px 30px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">🎣 Fishing Trip Confirmed!</h1>
          <p style="margin: 5px 0 0;">Thanks for booking with <strong>Fishing Tripper</strong>!</p>
        </div>

        <div style="padding: 30px; color: #333333;">
          <p style="font-size: 16px;">Hello ${user?.firstName || ''},</p>
          <p style="font-size: 16px;">Here are the details of your upcoming fishing adventure:</p>

          <table style="width: 100%; border-collapse: collapse; font-size: 15px; margin-top: 20px;">
            <tbody>
              <tr>
                <td style="padding: 10px;"><strong>📅 Trip Date:</strong></td>
                <td style="padding: 10px;">${date}</td>
              </tr>
              <tr style="background-color: #f9fafc;">
                <td style="padding: 10px;"><strong>⏰ Time:</strong></td>
                <td style="padding: 10px;">${time}</td>
              </tr>
              <tr>
                <td style="padding: 10px;"><strong>🙍‍♂️ User:</strong></td>
                <td style="padding: 10px;">
                  ${user?.firstName || ''} ${user?.lastName || ''}<br />
                  <a href="mailto:${user?.email || ''}" style="color: #0077b6;">${user?.email || ''}</a><br />
                  Phone: ${user?.phone || 'N/A'}
                </td>
              </tr>
              <tr style="background-color: #f9fafc;">
                <td style="padding: 10px; vertical-align: top;"><strong>📍 Meeting Point:</strong></td>
                <td style="padding: 10px;">
                  ${meetingPoint?.direction || 'N/A'}<br />
                  ${meetingPoint?.street || ''}<br />
                  ${meetingPoint?.city || ''}, ${meetingPoint?.postCode || ''}<br />
                  ${meetingPoint?.country || ''}
                </td>
              </tr>
              <tr>
                <td style="padding: 10px; vertical-align: top;"><strong>🧭 Captain:</strong></td>
                <td style="padding: 10px;">
                  ${captain?.firstName || ''} ${captain?.lastName || ''}<br />
                  Phone: ${captain?.phoneNumber || 'N/A'}<br />
                  <a href="mailto:${captain?.email || ''}" style="color: #0077b6;">${captain?.email || ''}</a>
                </td>
              </tr>
              <tr style="background-color: #f9fafc;">
                <td style="padding: 10px;"><strong>📄 Booking Reference Number:</strong></td>
                <td style="padding: 10px;">${bookingId}</td>
              </tr>
            </tbody>
          </table>

          <div style="margin: 30px 0; text-align: center;">
            <a href="${receiptUrl}" style="display: inline-block; padding: 12px 25px; background-color: #0077b6; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px;">
              View Receipt
            </a>
          </div>

          <p style="font-size: 14px; margin-bottom: 5px;">Need help or want to reschedule? Reach out to us or your captain anytime.</p>
          <p style="font-size: 14px;">We look forward to seeing you on the water! 🐟</p>
        </div>

        <div style="background-color: #f1f5f9; padding: 20px; text-align: center; font-size: 13px; color: #555;">
          Best regards,<br />
          The <strong>Fishing Tripper</strong> Team<br />
          📧 support@fishingtripper.com
        </div>
      </div>
    </body>
  </html>
  `;
};

export const emailBodyOfPaymentFailed = (
  userName: string,
  reason: string,
): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>Payment Failed</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f9fafb; color: #333;">
    <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1); padding: 30px;">
      <h2 style="color: #d90429; text-align: center;">❌ Payment Failed</h2>
      <p>Hi <strong>${userName}</strong>,</p>
      <p>We regret to inform you that your recent payment attempt on <strong>Fishing Tripper</strong> was unsuccessful.</p>
      
      <table style="margin-top: 20px; font-size: 16px;">
        <tr>
          <td style="padding: 8px 0;"><strong>📄 Reason:</strong></td>
          <td style="padding: 8px 0;">${reason}</td>
        </tr>
      </table>

      <p style="margin-top: 20px;">
        Please ensure that your payment method is valid and has sufficient funds, or try another card.
      </p>

      <div style="margin-top: 30px; text-align: center;">
        <a href="https://fishingtripper.com/payment-retry" style="background-color: #0077b6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold;">Retry Payment</a>
      </div>

      <p style="margin-top: 30px;">
        If the issue persists or you need help, feel free to contact our support team.
      </p>

      <p style="margin-top: 40px; font-size: 14px; color: #555;">
        Sincerely,<br>
        The <strong>Fishing Tripper</strong> Team<br>
        📧 support@fishingtripper.com
      </p>
    </div>
  </body>
  </html>
  `;
};
