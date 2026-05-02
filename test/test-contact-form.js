const axios = require("axios");

const testContactForm = async () => {
  console.log("🧪 Testing Contact Form Email Functionality\n");

  const testData = {
    name: "Test Developer",
    email: "test@example.com",
    message:
      "This is a test message from the contact form to verify email notifications are working properly.",
  };

  console.log("📧 Test Data:");
  console.log(`Name: ${testData.name}`);
  console.log(`Email: ${testData.email}`);
  console.log(`Message: ${testData.message}\n`);

  try {
    console.log("📤 Sending request to contact form API...");

    const response = await axios.post(
      "http://localhost:3001/api/v1/users/support",
      testData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (response.status === 200) {
      console.log("✅ SUCCESS: Contact form submitted successfully!");
      console.log("📬 Expected recipient: gangsn490@gmail.com");
      console.log(
        "📧 Email subject: New Contact Form Submission from Test Developer",
      );
      console.log("\n🔍 Response:");
      console.log(JSON.stringify(response.data, null, 2));
      console.log(
        "\n📩 Please check gangsn490@gmail.com for the notification email!",
      );
    } else {
      console.log("⚠️  Unexpected response status:", response.status);
    }
  } catch (error) {
    console.error("❌ FAILED: Error testing contact form");
    if (error.response) {
      console.error("Status:", error.response.status);
      console.error("Data:", error.response.data);
    } else if (error.request) {
      console.error("No response received:", error.message);
    } else {
      console.error("Error:", error.message);
    }
  }
};

// Run the test
testContactForm();
