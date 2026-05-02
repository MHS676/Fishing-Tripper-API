import { RegisterType, UserRoleEnum } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import config from '../../config';
import prisma from '../utils/prisma';

const superAdminData = {
  firstName: 'Super',
  lastName: 'Admin',
  email: config.admin_mail as string,
  password: config.admin_pass as string,
  role: UserRoleEnum.SUPERADMIN,
  isEmailVerified: true,
  isDeleted: false,
  chargeEnable: true,
  registerType: RegisterType.EMAILPASS,
};

const seedSuperAdmin = async () => {
  try {
    // Check if a super admin already exists
    const isSuperAdminExists = await prisma.user.findFirst({
      where: {
        role: UserRoleEnum.SUPERADMIN,
      },
    });

    // If not, create one
    if (!isSuperAdminExists) {
      superAdminData.password = await bcrypt.hash(
        config.super_admin_password as string,
        Number(config.bcrypt_salt_rounds) || 12
      );
      await prisma.user.create({
        data: superAdminData,
      });
      // console.log('Super Admin created successfully.');
    } else {
      return;
      //   console.log("Super Admin already exists.");
    }
  } catch (error) {
    // console.error('Error seeding Super Admin:', error);
  }
};

export default seedSuperAdmin;
