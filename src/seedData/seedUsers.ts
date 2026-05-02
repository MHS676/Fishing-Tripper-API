import { RegisterType, UserRoleEnum, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import prisma from '../app/utils/prisma';
import { stripe } from '../app/modules/User/services/user.service';

const testUsers = [
  {
    firstName: 'Super',
    lastName: 'Admin',
    email: 'superadmin@test.com',
    password: 'SuperAdmin123!',
    role: UserRoleEnum.SUPERADMIN,
    phoneNumber: '+1234567890',
  },
  {
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@test.com',
    password: 'Admin123!',
    role: UserRoleEnum.ADMIN,
    phoneNumber: '+1234567891',
  },
  {
    firstName: 'John',
    lastName: 'Captain',
    email: 'captain@test.com',
    password: 'Captain123!',
    role: UserRoleEnum.CAPTAIN,
    phoneNumber: '+1234567892',
  },
  {
    firstName: 'Jane',
    lastName: 'Customer',
    email: 'user@test.com',
    password: 'User123!',
    role: UserRoleEnum.USER,
    phoneNumber: '+1234567893',
  },
  {
    firstName: 'Mike',
    lastName: 'Fisher',
    email: 'fisherman@test.com',
    password: 'Fisher123!',
    role: UserRoleEnum.USER,
    phoneNumber: '+1234567894',
  },
  {
    firstName: 'Sarah',
    lastName: 'Skipper',
    email: 'captain2@test.com',
    password: 'Skipper123!',
    role: UserRoleEnum.CAPTAIN,
    phoneNumber: '+1234567895',
  },
];

async function seedTestUsers() {
  console.log('🌱 Starting test user seeding...');

  try {
    for (const userData of testUsers) {
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email: userData.email },
      });

      if (existingUser) {
        console.log(`⏭️  User ${userData.email} already exists, skipping...`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12);

      // Create Stripe customer for non-admin users
      let customerId: string | undefined;
      if (userData.role === UserRoleEnum.USER || userData.role === UserRoleEnum.CAPTAIN) {
        try {
          const customer = await stripe.customers.create({
            email: userData.email,
            name: `${userData.firstName} ${userData.lastName}`,
            phone: userData.phoneNumber,
          });
          customerId = customer.id;
        } catch (error) {
          console.log(`⚠️  Could not create Stripe customer for ${userData.email}:`, (error as Error).message);
        }
      }

      // Create user
      await prisma.user.create({
        data: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          phoneNumber: userData.phoneNumber,
          isEmailVerified: true,
          isDeleted: false,
          status: UserStatus.ACTIVE,
          chargeEnable: userData.role === UserRoleEnum.CAPTAIN ? true : undefined,
          registerType: RegisterType.EMAILPASS,
          customerId,
        },
      });

      console.log(`✅ Created ${userData.role}: ${userData.email}`);
    }

    console.log('\n🎉 Test user seeding completed successfully!');
    console.log('\n📋 Test Users Created:');
    console.log('┌─────────────────────────────────────────────────────────────┐');
    testUsers.forEach((user) => {
      console.log(`│ ${user.role.padEnd(12)} │ ${user.email.padEnd(25)} │ ${user.password.padEnd(15)} │`);
    });
    console.log('└─────────────────────────────────────────────────────────────┘');
  } catch (error) {
    console.error('❌ Error seeding test users:', error);
    throw error;
  }
}

// Run if executed directly
if (require.main === module) {
  seedTestUsers()
    .then(() => {
      console.log('\n✅ Seeding completed, exiting...');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Seeding failed:', error);
      process.exit(1);
    });
}

export default seedTestUsers;
