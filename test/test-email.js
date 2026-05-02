const nodemailer = require("nodemailer");

// Email configuration from your .env file
const emailConfig = {
  host: "smtp.office365.com",
  port: 587,
  secure: false, // false for port 587
  auth: {
    user: "tom@fishingtripper.com",
    pass: "Airbusa3501000!",
  },
  tls: {
    rejectUnauthorized: false,
    ciphers: "TLSv1.2",
  },
  requireTLS: true,
  connectionTimeout: 30000,
  greetingTimeout: 30000,
  socketTimeout: 30000,
  debug: true,
};

async function testEmail() {
  console.log("🧪 Testing Email Configuration...");

  try {
    console.log("🔧 Creating transporter...");
    const transporter = nodemailer.createTransporter(emailConfig);

    console.log("🔐 Verifying SMTP connection...");
    await transporter.verify();
    console.log("✅ SMTP connection verified successfully!");

    console.log("📤 Sending test email...");
    const result = await transporter.sendMail({
      from: '"Fishing Tripper Test" <tom@fishingtripper.com>',
      to: "tom@fishingtripper.com", // Sending to same address for testing
      subject: "Email Configuration Test ✅",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2 style="color: #2a5885;">Email Configuration Test</h2>
          <p>This is a test email to verify that your email configuration is working correctly.</p>
          <p><strong>Test Date:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>SMTP Host:</strong> ${emailConfig.host}</p>
          <p><strong>SMTP Port:</strong> ${emailConfig.port}</p>
          <p><strong>From Email:</strong> ${emailConfig.auth.user}</p>
          <hr>
          <p style="color: green;">✅ If you're reading this, emails are working correctly!</p>
        </div>
      `,
    });

    console.log("🎉 Email sent successfully!");
    console.log("📧 Message ID:", result.messageId);
    console.log("📮 Accepted:", result.accepted);
    console.log("❌ Rejected:", result.rejected);

    transporter.close();
    return true;
  } catch (error) {
    console.error("❌ Email test failed:", error.message);
    console.error("🔍 Full error:", error);
    return false;
  }
}

// Test Support Form Email Template
async function testSupportEmail() {
  console.log("📝 Testing Support Form Email...");

  try {
    const transporter = nodemailer.createTransporter(emailConfig);

    const supportHtml = `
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
            border-radius: 8px;
            margin: 20px 0;
        }
        .field {
            margin-bottom: 15px;
        }
        .label {
            font-weight: bold;
            color: #2a5885;
        }
    </style>
</head>
<body>
    <div class="header">New Contact Form Submission</div>
    
    <div class="content">
        <div class="field">
            <div class="label">Name:</div>
            <div>Test User</div>
        </div>
        
        <div class="field">
            <div class="label">Email:</div>
            <div>test@example.com</div>
        </div>
        
        <div class="field">
            <div class="label">Message:</div>
            <div>This is a test message to verify the contact form email is working correctly.</div>
        </div>
    </div>
    
    <p style="color: #666; font-size: 14px;">
        This email was automatically generated from the Fishing Tripper contact form.
    </p>
</body>
</html>`;

    const result = await transporter.sendMail({
      from: '"Fishing Tripper Contact" <tom@fishingtripper.com>',
      to: "tom@fishingtripper.com",
      subject: "Test Contact Form Submission from Test User",
      html: supportHtml,
    });

    console.log("✅ Support email test successful!");
    console.log("📧 Message ID:", result.messageId);
    transporter.close();
    return true;
  } catch (error) {
    console.error("❌ Support email test failed:", error.message);
    return false;
  }
}

// Run tests
async function runAllTests() {
  console.log("🚀 Starting Email Tests...\n");

  const basicTest = await testEmail();
  console.log("\n" + "=".repeat(50) + "\n");

  const supportTest = await testSupportEmail();

  console.log("\n" + "=".repeat(50));
  console.log("📊 Test Results:");
  console.log(`Basic Email: ${basicTest ? "✅ PASS" : "❌ FAIL"}`);
  console.log(`Support Email: ${supportTest ? "✅ PASS" : "❌ FAIL"}`);

  if (basicTest && supportTest) {
    console.log(
      "\n🎉 All email tests passed! Your email system is working correctly.",
    );
  } else {
    console.log(
      "\n⚠️  Some email tests failed. Check the configuration and error messages above.",
    );
  }
}

runAllTests().catch(console.error);
