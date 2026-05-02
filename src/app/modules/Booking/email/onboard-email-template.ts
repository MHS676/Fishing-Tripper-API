export const emailBodyOfOnboardingLink = (link: string): string => {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Complete Your Onboarding</title>
  <!-- Added CSS styles to head section for better organization -->
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: Arial, sans-serif;
      background-color: #f2f4f7;
      color: #333;
    }
    
    .email-container {
      max-width: 600px;
      margin: 40px auto;
      background-color: #ffffff;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    
    .header {
      color: black !important;
      padding: 0px 15px;
      text-align: center;
    }
    
    .logo {
      height: 150px;
      width: auto;
      margin-bottom: 10px;
    }
    
    .header h1 {
      margin: 0;
      font-size: 28px;
      font-weight: bold;
    }
    
    .header p {
      margin: 10px 0 0 0;
      font-size: 16px;
      opacity: 0.9;
    }
    
    .content {
      padding: 30px;
    }
    
    .button-container {
      text-align: center;
      margin-top: 30px;
    }
    
    .cta-button {
      background-color: #FF9500;
      color: white;
      padding: 12px 25px;
      text-decoration: none;
      border-radius: 6px;
      font-weight: bold;
      display: inline-block;
    }
    
    .footer-text {
      margin-top: 40px;
      font-size: 14px;
      color: #666;
    }
    
    .spacing-top {
      margin-top: 30px;
    }
  </style>
</head>
<body>
  <!-- Replaced inline styles with CSS classes -->
  <div class="email-container">
    <div class="header">
      <img src="https://res.cloudinary.com/dp73fgjub/image/upload/v1759903295/cd9fd8629144cf90a194585b23cc5f92a899a445_ro9p4j.png" alt="Fishing Tripper Logo" class="logo">
      <p>Complete Your Onboarding</p>
    </div>

    <div class="content">
      <p>Hello,</p>
      <p>You're just one step away from completing your onboarding with <strong>Fishing Tripper</strong>.</p>
      <p>Click the button below to securely finish setting up your Stripe account:</p>

      <div class="button-container">
        <a href="${link}" class="cta-button">
          Complete Onboarding
        </a>
      </div>

      <p class="spacing-top">If you have any questions, feel free to reach out to our support team.</p>

      <p class="footer-text">
        Best regards,<br>
        The <strong>Fishing Tripper</strong> Team<br>
        support@fishingtripper.com
      </p>
    </div>
  </div>
</body>
</html>
 `;
};
