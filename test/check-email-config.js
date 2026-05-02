require("dotenv").config();

console.log("📧 Email Configuration Check\n");
console.log("Environment:", process.env.NODE_ENV || "development");
console.log("Admin Email (ADMIN_MAIL):", process.env.ADMIN_MAIL);
console.log("SMTP User:", process.env.SMTP_USER);
console.log("Expected recipient for contact form:", process.env.ADMIN_MAIL);

console.log(
  "\n✅ Contact form notifications will be sent to:",
  process.env.ADMIN_MAIL,
);
