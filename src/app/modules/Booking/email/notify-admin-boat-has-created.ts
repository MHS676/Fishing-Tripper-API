export const notifyAdminBoatHasCreated = ({
  link,
  captainName,
  captainEmail,
  captainPhone,
  subscriptionDate,
}: {
  link: string;
  captainName: string;
  captainEmail: string;
  captainPhone: string;
  subscriptionDate: string;
}): string => {
  const currYear = new Date().getFullYear();
  return `<!DOCTYPE html>
  <html lang="en">
  <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>New Captain Subscription - Fishing Tripper</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f8f9fa; line-height: 1.6;">
      <table role="presentation" cellspacing="0" cellpadding="0" style="width: 100%; background-color: #f8f9fa;">
          <tr>
              <td align="center">
                  <table role="presentation" cellspacing="0" cellpadding="0" style="max-width: 600px; width: 100%; background-color: #ffffff; box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);">
                      <tr>
                          <td style="text-align: center; padding: 20px;">
                              <!-- Logo Image -->
                              <img src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png" alt="Fishing Tripper" style="height: 150px; width: auto; margin-bottom: 10px;">
                          </td>
                      </tr>
                      <tr>
                          <td style="padding: 40px;">
                              <p style="font-size: 18px; color: #333333;">Hello Admin,</p>
                              <p style="font-size: 16px; color: #555555;">A new captain has successfully subscribed to Fishing Tripper and created their first boat listing. Please review the details below.</p>
                              <!-- Notification Box -->
                              <table role="presentation" cellspacing="0" cellpadding="0" style="width: 100%; background-color: #e8f5e8; border: 2px solid #4caf50; border-radius: 8px; padding: 20px; margin: 30px 0; text-align: center;">
                                  <tr>
                                      <td style="font-size: 24px; margin-bottom: 10px;">🚤</td>
                                  </tr>
                                  <tr>
                                      <td style="font-size: 20px; color: #2e7d32; margin: 0 0 10px 0;">New Captain Subscription!</td>
                                  </tr>
                                  <tr>
                                      <td style="font-size: 16px; color: #555555;">A new boat has been added to the platform</td>
                                  </tr>
                              </table>
                              <!-- Captain Information -->
                              <table role="presentation" cellspacing="0" cellpadding="0" style="width: 100%; margin: 30px 0;">
                                  <tr>
                                      <td style="font-size: 18px; color: #FF9500; font-weight: 600; border-bottom: 2px solid #FF9500; padding-bottom: 5px;">🧑‍✈️ Captain Information</td>
                                  </tr>
                                  <tr>
                                      <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                                          <span style="font-weight: 600; color: #333333;">Name:</span>
                                          <span style="color: #555555; float: right;">${captainName}</span>
                                      </td>
                                  </tr>
                                  <tr>
                                      <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                                          <span style="font-weight: 600; color: #333333;">Email:</span>
                                          <span style="color: #555555; float: right;">${captainEmail}</span>
                                      </td>
                                  </tr>
                                  <tr>
                                      <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                                          <span style="font-weight: 600; color: #333333;">Phone:</span>
                                          <span style="color: #555555; float: right;">${captainPhone}</span>
                                      </td>
                                  </tr>
                                  <tr>
                                      <td style="padding: 12px 0; border-bottom: 1px solid #eeeeee;">
                                          <span style="font-weight: 600; color: #333333;">Subscription Date:</span>
                                          <span style="color: #555555; float: right;">${subscriptionDate}</span>
                                      </td>
                                  </tr>
                              </table>
                              <div style="text-align: center;">
                                  <a href="${link}" style="display: inline-block; background-color: #FF9500; color: white; text-decoration: none; padding: 14px 28px; border-radius: 6px; font-weight: 600; font-size: 16px; margin: 20px 0; text-align: center;">Review in Admin Dashboard</a>
                              </div>
                          </td>
                      </tr>
                      <tr>
                          <td style="background-color: #f8f9fa; padding: 30px 40px; text-align: center; color: #666666; font-size: 14px;">
                              <p style="margin: 5px 0;"><strong>Fishing Tripper Admin Panel</strong></p>
                              <p style="margin: 5px 0;">This is an automated notification. Please do not reply to this email.</p>
                              <p style="margin: 5px 0;">© ${currYear} Fishing Tripper. All rights reserved.</p>
                          </td>
                      </tr>
                  </table>
              </td>
          </tr>
      </table>
  </body>
  </html>
  `;
};
