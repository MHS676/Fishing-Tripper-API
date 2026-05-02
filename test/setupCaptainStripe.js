/** @format */

/**
 * This script creates a Stripe Connect account for a captain
 * and updates their database record with the account ID.
 *
 * Run with: node setupCaptainStripe.js
 */

const { PrismaClient } = require("@prisma/client");
const Stripe = require("stripe");

const prisma = new PrismaClient();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

async function setupCaptainStripe() {
  const captainEmail = "captain@test.com"; // Change this to your captain's email

  console.log("🔧 Setting up Stripe Connect for captain...\n");

  try {
    // 1. Find the captain
    const captain = await prisma.user.findUnique({
      where: { email: captainEmail },
    });

    if (!captain) {
      console.log(`❌ Captain with email ${captainEmail} not found!`);
      return;
    }

    console.log(`✅ Found captain: ${captain.firstName} ${captain.lastName}`);

    // 2. Check if captain already has a Stripe account
    if (captain.accountId) {
      console.log(
        `ℹ️  Captain already has Stripe accountId: ${captain.accountId}`
      );

      // Verify if the account is valid
      try {
        const account = await stripe.accounts.retrieve(captain.accountId);
        console.log(`✅ Stripe account is valid!`);
        console.log(`   - Account ID: ${account.id}`);
        console.log(`   - Charges Enabled: ${account.charges_enabled}`);
        console.log(`   - Payouts Enabled: ${account.payouts_enabled}`);

        if (!account.charges_enabled) {
          console.log(
            "\n⚠️  Account needs onboarding. Generating onboarding link..."
          );
          const accountLink = await stripe.accountLinks.create({
            account: captain.accountId,
            refresh_url: "http://localhost:3000/dashboard/boat-trip",
            return_url: "http://localhost:3000/dashboard/boat-trip",
            type: "account_onboarding",
          });
          console.log(`\n🔗 Onboarding URL: ${accountLink.url}`);
          console.log("\n   Captain needs to complete onboarding at this URL.");
        }
        return;
      } catch (error) {
        console.log(
          `❌ Stripe account ${captain.accountId} is invalid. Creating new one...`
        );
      }
    }

    // 3. Create a new Stripe Connect Express account
    console.log("\n📝 Creating new Stripe Connect account...");

    const account = await stripe.accounts.create({
      type: "express",
      country: "US",
      email: captain.email,
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      business_type: "individual",
      business_profile: {
        name: `${captain.firstName} ${captain.lastName} Charters`,
        mcc: "4457", // Boat rentals and leasing
      },
    });

    console.log(`✅ Stripe Connect account created: ${account.id}`);

    // 4. Update the captain's record in the database
    await prisma.user.update({
      where: { id: captain.id },
      data: {
        accountId: account.id,
        chargeEnable: false, // Will be enabled after onboarding
      },
    });

    console.log(`✅ Captain's database record updated with accountId`);

    // 5. Generate onboarding link
    const accountLink = await stripe.accountLinks.create({
      account: account.id,
      refresh_url: "http://localhost:3000/dashboard/boat-trip",
      return_url: "http://localhost:3000/dashboard/boat-trip",
      type: "account_onboarding",
    });

    console.log("\n" + "=".repeat(60));
    console.log("🎉 SUCCESS! Stripe Connect account created!");
    console.log("=".repeat(60));
    console.log(`\nAccount ID: ${account.id}`);
    console.log(`\n🔗 ONBOARDING URL:`);
    console.log(`\n${accountLink.url}`);
    console.log(
      "\n⚠️  IMPORTANT: The captain must complete onboarding at the URL above"
    );
    console.log("   to enable charges and receive payments.\n");
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

setupCaptainStripe();
