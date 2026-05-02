export const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  status: true,
  isEmailVerified: true,
  createdAt: true,
};

// ✅ VERIFY EMAIL HTML
// GET:: users/verify-email?token=...
// Body: none
export const verifyEmailHTML = (link: string) => {
  return `
  <!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Email Verification</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }
        .email-container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            padding: 20px;
            border-radius: 8px;
            box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
        }
        .header {
            text-align: center;
            padding: 20px 0;
        }
        .header h1 {
            color: #333333;
            margin: 0;
        }
        .content {
            padding: 20px;
            text-align: center;
        }
        .content p {
            color: #555555;
            line-height: 1.6;
        }
        .button {
            display: inline-block;
            padding: 10px 20px;
            margin: 20px 0;
            font-size: 16px;
            color: #ffffff;
            background-color: #007bff;
            text-decoration: none;
            border-radius: 5px;
        }
        .footer {
            text-align: center;
            padding: 20px;
            font-size: 12px;
            color: #777777;
        }
    </style>
</head>
<body>
    <div class="email-container">
        <div class="header">
            <h1>Let's Ignite Your Child's Love for Learning</h1>
        </div>
        <div class="content">
            <p>Thank you for signing up! To complete your registration, please verify your email address by clicking the button below:</p>
            <a href=${link} class="button">Verify Email Address</a>
            <p>If you did not create an account, no further action is required.</p>
        </div>
        <div class="footer">
            <p>&copy; 2023 Your Company. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
  `;
};

// ✅ SUCCESS EMAIL VERIFICATION
// GET:: users/verify-email?token=...
// Body: none
export const successEmailVerificationHTML = () => {
  return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification Success</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            background-color: #f4f4f9;
            display: flex;
            justify-content: center;
            align-items: center;
            height: 100vh;
            margin: 0;
          }
          .container {
            text-align: center;
            background: white;
            padding: 2rem;
            border-radius: 10px;
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          }
          h1 {
            color: #4CAF50;
            font-size: 2.5rem;
            margin-bottom: 1rem;
          }
          p {
            color: #333;
            font-size: 1.2rem;
          }
          .icon {
            font-size: 4rem;
            color: #4CAF50;
            margin-bottom: 1rem;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="icon">✔</div>
          <h1>Email Verified</h1>
          <p>Your email has been successfully verified.</p>
        </div>
      </body>
      </html>
    `;
};

// ✅ FAILED EMAIL VERIFICATION
// GET:: users/verify-email?token=...
// Body: none
export const failedEmailVerificationHTML = (client_server: string) => {
  return `
          <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Email Verification Failed</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          background-color: #f4f4f9;
          display: flex;
          justify-content: center;
          align-items: center;
          height: 100vh;
          margin: 0;
        }
        .container {
          text-align: center;
          background: white;
          padding: 2rem;
          border-radius: 10px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
          width: 90%;
          max-width: 500px;
        }
        h1 {
          color: #FF5252;
          font-size: 2.5rem;
          margin-bottom: 1rem;
        }
        p {
          color: #333;
          font-size: 1.2rem;
        }
        .icon {
          font-size: 4rem;
          color: #FF5252;
          margin-bottom: 1rem;
        }
        button {
          background-color: #FF5252;
          color: white;
          padding: 1rem 2rem;
          font-size: 1.2rem;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          transition: background-color 0.3s ease;
          margin-top: 1rem;
        }
        button:hover {
          background-color: #e04747;
        }
        a {
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">✖</div>
        <h1>Verification Failed</h1>
        <p>Your email verification token is invalid or has expired. <br /> Please request a new verification email to proceed.</p>
        <p>Thank you for using our service.</p>
        <a href="${client_server}">
          <button>Go to Home</button>
        </a>
      </div>
    </body>
    </html>
        `;
};

// ✅ SUBSCRIPTION END EMAIL
// POST:: users/send-email-subscription-end/:userId
// Body: none
export const sendEmail = (link: string) => {
  const html = `
  <!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.5;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      text-align: center;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6772e5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
      margin: 20px 0;
    }
    .small {
      font-size: 12px;
      color: #777;
      margin-top: 30px;
    }
  </style>
</head>
<body>
  <p>Please click below to complete your account activation:</p>
  
  <a href="${link}" class="button">Activate Your Account</a>
  
  <p class="small">This link will expire in 24 hours</p>
</body>
</html>`;

  return html;
};

// ✅ SUBSCRIPTION END EMAIL
// POST:: users/send-email-subscription-end/:userId
// Body: none
export const subscriptionEndEmail = (
  firstName: string,
  lastName: string,
  amount: string,
) => {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body {
      font-family: 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
    }
    .logo {
      max-height: 50px;
      margin-bottom: 20px;
    }
    .content {
      background-color: #f9f9f9;
      padding: 25px;
      border-radius: 8px;
    }
    .button {
      display: inline-block;
      padding: 12px 24px;
      background-color: #6772e5;
      color: white;
      text-decoration: none;
      border-radius: 4px;
      font-weight: bold;
      margin: 20px 0;
    }
    .footer {
      margin-top: 30px;
      font-size: 12px;
      color: #777;
      text-align: center;
    }
    .highlight-box {
      background-color: #f0f7ff;
      border-left: 4px solid #6772e5;
      padding: 15px;
      margin: 20px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <!-- Replace with your logo -->
    <img src="https://yourcompany.com/logo.png" alt="Company Logo" class="logo">
    <h2>Subscription Renewal Notification</h2>
  </div>
  
  <div class="content">
    <p>Dear ${firstName} ${lastName},</p>
    
    <p>Your subscription period has ended, and we've successfully processed your renewal payment.</p>
    
    <div class="highlight-box">
      <p><strong>Renewal Details:</strong></p>
      <p>Amount Charged: ${amount}</p>
    </div>
    
    <p>Your subscription remains active without interruption. Below are your next steps:</p>
    
    <ul>
      <li>Access your account dashboard to view updated billing details</li>
      <li>Review your subscription usage</li>
      <li>Update payment method if needed</li>
    </ul>
    
    <p>If you have any questions about this renewal or believe this was processed in error, please contact our support team immediately.</p>
  </div>
  
  <div class="footer">
    <p>© ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
    <p>To update your email preferences, please visit your account settings.</p>
  </div>
</body>
</html>`;

  return html;
};

// ✅ CONTACT SUPPORT
// POST:: users/support
// Body: { name, email, message }
export const generateEmailBodyofSupport = (
  name: string,
  email: string,
  message: string,
) => {
  // Safeguard against undefined/null values
  const safeName = name || 'Not provided';
  const safeEmail = email || 'Not provided';
  const safeMessage = message || 'No message content';
  
  return `
<!DOCTYPE html>
<html>
<head>
    <style>
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }
        .header {
            color: #2a5885;
            font-size: 24px;
            margin-bottom: 20px;
            border-bottom: 2px solid #f0f0f0;
            padding-bottom: 10px;
        }
        .content {
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        .footer {
            font-size: 12px;
            color: #777777;
            text-align: center;
            margin-top: 30px;
        }
        .highlight {
            font-weight: bold;
            color: #2a5885;
        }
        .message-box {
            background-color: #ffffff;
            border-left: 4px solid #2a5885;
            padding: 15px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="header">New Message from Fishing Tripper Contact Form</div>
    
    <div class="content">
        <p>You've received a new message from:</p>
        
        <p><span class="highlight">Name:</span> ${safeName}</p>
        <p><span class="highlight">Email:</span> ${safeEmail}</p>
        
        <p><span class="highlight">Message:</span></p>
        <div class="message-box">
            ${safeMessage}
        </div>
    </div>
    
    <div class="footer">
        <p>22-25 Portman Close, London, W1H 6BS, United Kingdom</p>
        <p>© ${new Date().getFullYear()} Fishing Tripper. All rights reserved.</p>
    </div>
</body>
</html>
  `;
}; 

// ✅ MORE INFO NEEDED EMAIL
// POST:: users/send-email-more-info/:captainId
// Body: none
export const emailBodyRequestMoreInfo = (): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>More Information Needed</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f3f4f6; color: #333;">
    <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); padding: 30px;">
      <h2 style="color: #d97706; text-align: center;">📝 More Information Required</h2>
      <p>Hi Captain,</p>

      <p>To complete your onboarding with <strong>Fishing Tripper</strong>, we need a bit more information from you.</p>

      <p style="margin-top: 30px;">This step is necessary to comply with financial regulations and ensure smooth payouts.</p>

      <p>If you have any questions, feel free to contact us at <a href="mailto:support@fishingtripper.com">support@fishingtripper.com</a>.</p>

      <p style="margin-top: 40px; font-size: 14px; color: #666;">
        Thank you,<br>
        The <strong>Fishing Tripper</strong> Team
      </p>
    </div>
  </body>
  </html>
  `;
};

// ✅ PASSWORD RESET EMAIL
// POST:: users/send-email-reset-password/:captainId
// Body: none
export const emailBodyPasswordReset = (link: string): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Password Reset - Fishing Tripper</title>
    </head>
    <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333;">
      <div style="max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 10px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); padding: 30px;">
        <h2 style="color: #0077b6; text-align: center;">🔒 Password Reset Request</h2>
        
        <p>Hi there,</p>

        <p>If you made this request, please click the button below to set a new password:</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${link}" style="background-color: #0077b6; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 6px; font-weight: bold; display: inline-block;">
            Reset Password
          </a>
        </div>

        <p>If you didn’t request this, you can safely ignore this email — your password will not be changed.</p>

        <p style="margin-top: 40px; font-size: 14px; color: #666;">
          Thanks,<br />
          The <strong>Fishing Tripper</strong> Team<br />
          📧 support@fishingtripper.com
        </p>
      </div>
    </body>
  </html>
  `;
};

// ✅ ACCOUNT REMOVAL EMAIL
// DELETE:: users/:id
// Body: none
export const emailBodyOTP = (
  email: string,
  otp: string,
  resetLink: string,
): string => {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <title>Password Reset OTP</title>
      </head>
      <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; color: #333; padding: 20px;">
        <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <h2 style="color: #0077b6; text-align: center;">🔐 Password Reset Request</h2>

          <p>Hello <strong>${email}</strong>,</p>

          <p>You recently requested to reset your password on <strong>Fishing Tripper</strong>. Use the following one-time password (OTP) to continue:</p>

          <div style="text-align: center; margin: 20px 0;">
            <span style="font-size: 36px; font-weight: bold; color: #0077b6;">${otp}</span>
          </div>

          <p>This OTP is valid for the next 5 minutes.</p>

          <p>Alternatively, you can reset your password directly by clicking the link below:</p>

          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #0077b6; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: bold;">
              Reset Password
            </a>
          </div>

          <p>If you did not request this password reset, please ignore this email. Your account is safe.</p>

          <p style="margin-top: 40px; font-size: 14px; color: #888;">
            — Fishing Tripper Support Team<br />
            📧 support@fishingtripper.com
          </p>
        </div>
      </body>
    </html>
  `;
};

// ✅ ACCOUNT REMOVAL EMAIL
// DELETE:: users/:id
// Body: none
export const getUserRemovalEmailBody = (
  userName: string,
  supportEmail: string,
): string => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      color: #2c3e50;
      font-size: 24px;
      margin-bottom: 20px;
    }
    .content {
      margin-bottom: 30px;
    }
    .footer {
      font-size: 12px;
      color: #7f8c8d;
      margin-top: 30px;
      border-top: 1px solid #eee;
      padding-top: 10px;
    }
    .highlight {
      background-color: #f8f9fa;
      padding: 10px;
      border-radius: 4px;
      border-left: 4px solid #e74c3c;
      margin: 15px 0;
    }
  </style>
</head>
<body>
  <div class="header">Account Removal Notification</div>
  <div class="content">
    <p>Dear ${userName},</p>
    
    <div class="highlight">
      <p>We're writing to inform you that your account has been removed from our system as per your request or our administrative policies.</p>
    </div>

    <p>All your personal data has been securely deleted in accordance with our privacy policy.</p>
    
    <p>If this was a mistake or you have any questions, please contact our support team immediately at <a href="mailto:${supportEmail}">${supportEmail}</a>.</p>
  </div>
  <div class="footer">
    <p>Thank you for having been part of our community.</p>
    <p>© ${new Date().getFullYear()} Your Company Name. All rights reserved.</p>
  </div>
</body>
</html>
`;

// Usage example:
// const emailBody = getUserRemovalEmailBody("John Doe", "support@fishingtripper.com");
// console.log(emailBody); // This would output the complete HTML
export const removeFields = [
  'password',
  'emailVerificationToken',
  'emailVerificationTokenExpires',
  'otp',
  'otpExpiry',
  'isEmailVerified',
];
