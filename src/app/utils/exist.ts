import { UserStatus } from '@prisma/client';
import httpStatus from 'http-status';
import { omit } from 'lodash';
import AppError from '../errors/AppError';
import { removeFields } from '../modules/User/user.constant';
import prisma from './prisma';

const isValidUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      status: UserStatus.ACTIVE,
      isDeleted: false,
      isEmailVerified: true,
    },
  });
  if (!user) {
    throw new AppError(httpStatus.BAD_REQUEST, 'user not found');
  }
  return user;
};

const isUser = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
      status: UserStatus.ACTIVE,
      isDeleted: false,
      isEmailVerified: true,
    },
    include: {
      paymentMethod: true,
    },
  });
  if (!user) {
    throw new AppError(httpStatus.BAD_REQUEST, 'user not found');
  }
  return omit(user, removeFields);
};

const isUserWithEmail = async (email: string) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
      status: UserStatus.ACTIVE,
      isDeleted: false,
      isEmailVerified: true,
    },
  });

  if (!user) {
    throw new AppError(httpStatus.BAD_REQUEST, 'user not found');
  }
  return omit(user, removeFields);
};

const isBoat = async (boatId: string) => {
  const boat = await prisma.boat.findUnique({
    where: {
      id: boatId,
    },
    include: {
      captain: true,
      trips: true,
      meetingPoint: true,
    },
  });
  if (!boat) {
    throw new AppError(httpStatus.BAD_REQUEST, 'boat do not exist');
  }
  return boat;
};

const isTrip = async (tripId: string) => {
  const trip = await prisma.trips.findUnique({
    where: {
      id: tripId,
    },
  });
  if (!trip) {
    throw new AppError(httpStatus.BAD_REQUEST, 'trip do not exist');
  }
  return trip;
};

export const exist = {
  isUser,
  isUserWithEmail,
  isBoat,
  isTrip,
  isValidUser,
};
