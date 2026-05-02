#!/usr/bin/env node

/**
 * Testing Flow Helper Script
 *
 * This script helps test the complete user flow from registration to deletion
 * Run with: node test-user-flow.js
 */

const colors = {
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  reset: "\x1b[0m",
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✅ ${msg}${colors.reset}`),
  warning: (msg) => console.log(`${colors.yellow}⚠️ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}❌ ${msg}${colors.reset}`),
  step: (msg) => console.log(`${colors.magenta}🔄 ${msg}${colors.reset}`),
  header: (msg) =>
    console.log(
      `\n${colors.cyan}${"=".repeat(50)}${colors.reset}\n${colors.cyan}${msg}${colors.reset}\n${colors.cyan}${"=".repeat(50)}${colors.reset}`,
    ),
};

const API_BASE = "http://localhost:3001/api/v1";

async function makeRequest(method, endpoint, data = null, headers = {}) {
  const url = `${API_BASE}${endpoint}`;

  const options = {
    method,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
  };

  if (data) {
    options.body = JSON.stringify(data);
  }

  try {
    console.log(`📡 ${method} ${url}`);
    const response = await fetch(url, options);
    const result = await response.json();

    if (response.ok) {
      log.success(`API Response: ${response.status}`);
      return { success: true, data: result, status: response.status };
    } else {
      log.error(
        `API Error: ${response.status} - ${result.message || "Unknown error"}`,
      );
      return { success: false, error: result, status: response.status };
    }
  } catch (error) {
    log.error(`Network Error: ${error.message}`);
    return { success: false, error: error.message };
  }
}

// Test data
const TEST_EMAIL = "test@example.com";
const TEST_USER_DATA = {
  firstName: "Test",
  lastName: "User",
  email: TEST_EMAIL,
  password: "TestPassword123!",
  phoneNumber: "+1234567890",
  role: "USER",
};

const ADMIN_LOGIN = {
  email: "tanvirhossain.1017@gmail.com",
  password: "123456",
};

async function testUserRegistration() {
  log.header("Testing User Registration Flow");

  log.step("1. Attempting user registration...");
  const registerResult = await makeRequest(
    "POST",
    "/users/register",
    TEST_USER_DATA,
  );

  if (registerResult.success) {
    log.success("User registration successful");
    return true;
  } else if (
    registerResult.status === 400 &&
    registerResult.error.message.includes("already exists")
  ) {
    log.warning("User already exists (this is the issue we're testing)");
    return false;
  } else {
    log.error("Unexpected registration error");
    return false;
  }
}

async function adminLogin() {
  log.step("Logging in as admin...");
  const loginResult = await makeRequest("POST", "/auth/login", ADMIN_LOGIN);

  if (loginResult.success) {
    log.success("Admin login successful");
    return loginResult.data.data.accessToken;
  } else {
    log.error("Admin login failed");
    return null;
  }
}

async function listAllUsers(token) {
  log.step("Getting all users from admin panel...");
  const usersResult = await makeRequest("GET", "/users", null, {
    Authorization: `Bearer ${token}`,
  });

  if (usersResult.success) {
    const users = usersResult.data.data.data;
    log.info(`Found ${users.length} users in admin panel`);

    const testUser = users.find((u) => u.email === TEST_EMAIL);
    if (testUser) {
      log.success(`Found test user: ${testUser.email} (ID: ${testUser.id})`);
      log.info(
        `User status: verified=${testUser.isEmailVerified}, deleted=${testUser.isDeleted}`,
      );
      return testUser;
    } else {
      log.warning(`Test user ${TEST_EMAIL} not found in admin list`);
      return null;
    }
  } else {
    log.error("Failed to get users list");
    return null;
  }
}

async function deleteUser(token, userId, hardDelete = false) {
  const endpoint = hardDelete
    ? `/users/hard-delete/${userId}`
    : `/users/${userId}`;
  const deleteType = hardDelete ? "HARD DELETE" : "soft delete";

  log.step(`Attempting ${deleteType} of user...`);
  const deleteResult = await makeRequest("DELETE", endpoint, null, {
    Authorization: `Bearer ${token}`,
  });

  if (deleteResult.success) {
    log.success(`User ${deleteType} successful`);
    return true;
  } else {
    log.error(`User ${deleteType} failed`);
    return false;
  }
}

async function testCompleteFlow() {
  log.header("🧪 Testing Complete User Flow");

  // Step 1: Try registration
  const registrationWorked = await testUserRegistration();

  if (registrationWorked) {
    log.success("Registration flow working correctly");
    return;
  }

  // Step 2: Login as admin
  const token = await adminLogin();
  if (!token) {
    log.error("Cannot proceed without admin token");
    return;
  }

  // Step 3: List users to find the problematic user
  const testUser = await listAllUsers(token);

  if (testUser) {
    log.info("User is visible in admin panel - soft delete and try again");

    // Step 4: Try soft delete first
    const softDeleted = await deleteUser(token, testUser.id, false);

    if (softDeleted) {
      // Step 5: Try registration again
      log.step("Trying registration after soft delete...");
      const regAfterSoft = await testUserRegistration();

      if (regAfterSoft) {
        log.success(
          "✨ Registration worked after soft delete! Smart registration logic working.",
        );
        return;
      }
    }

    // Step 6: If still not working, try hard delete
    log.step("Trying hard delete...");
    const hardDeleted = await deleteUser(token, testUser.id, true);

    if (hardDeleted) {
      // Step 7: Try registration one more time
      log.step("Trying registration after hard delete...");
      const regAfterHard = await testUserRegistration();

      if (regAfterHard) {
        log.success("✨ Registration worked after hard delete!");
      } else {
        log.error(
          "Registration still failing after hard delete - something else is wrong",
        );
      }
    }
  } else {
    log.warning(
      "User not found in admin panel but registration claims it exists",
    );
    log.info(
      "This is the exact issue we fixed - user exists but is hidden from admin",
    );

    // The user exists somewhere (unverified or soft-deleted) but admin can't see them
    log.info(
      "With the new code, admin should now see all users including unverified/deleted ones",
    );
  }
}

async function testEmailFlow() {
  log.header("📧 Testing Email Flow");

  const testEmailData = {
    name: "Test User",
    email: "test@example.com",
    description: "Testing the email system from the flow test script",
  };

  log.step("Testing support/contact form email...");
  const emailResult = await makeRequest(
    "POST",
    "/users/support",
    testEmailData,
  );

  if (emailResult.success) {
    log.success("Support email sent successfully!");
    log.info("Check tom@fishingtripper.com for the test email");
  } else {
    log.error("Support email failed");
    console.log("Error details:", emailResult.error);
  }
}

// CLI argument handling
const args = process.argv.slice(2);
const command = args[0];

async function main() {
  console.log(
    `${colors.cyan}🎣 Fishing Tripper - Test Flow Helper${colors.reset}`,
  );
  console.log(
    `${colors.white}Usage: node test-user-flow.js [command]${colors.reset}`,
  );
  console.log(`${colors.white}Commands: user, email, all${colors.reset}\n`);

  switch (command) {
    case "user":
      await testCompleteFlow();
      break;
    case "email":
      await testEmailFlow();
      break;
    case "all":
    default:
      await testCompleteFlow();
      console.log("\n");
      await testEmailFlow();
      break;
  }

  console.log("\n" + colors.cyan + "✨ Testing complete!" + colors.reset);
}

// Check if fetch is available (Node.js 18+)
if (typeof fetch === "undefined") {
  console.log(
    colors.red +
      "❌ This script requires Node.js 18+ or you can install node-fetch" +
      colors.reset,
  );
  console.log(
    colors.yellow + "Install fetch: npm install node-fetch" + colors.reset,
  );
  process.exit(1);
}

main().catch((error) => {
  log.error("Test script failed: " + error.message);
  console.error(error);
});
