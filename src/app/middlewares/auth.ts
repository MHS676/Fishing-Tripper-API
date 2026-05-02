import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../config';
import AppError from '../errors/AppError';
import prisma from '../utils/prisma';
import { verifyToken } from '../utils/verifyToken';

const auth = (...roles: string[]) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'You are not authorized!');
      }

      // Strip "Bearer " prefix if present
      const token = authHeader.startsWith('Bearer ')
        ? authHeader.substring(7)
        : authHeader;

      console.log('🔐 Auth token received:', token.substring(0, 20) + '...');

      const verifyUserToken = verifyToken(
        token,
        config.jwt.access_secret as Secret,
      );

      console.log('✅ Token verified for user:', verifyUserToken.id, verifyUserToken.role);

      // Check user is exist
      const user = await prisma.user.findUniqueOrThrow({
        where: {
          id: verifyUserToken.id,
        },
      });

      if (!user) {
        throw new AppError(httpStatus.UNAUTHORIZED, 'You are not authorized!');
      }

      req.user = verifyUserToken;

      if (roles.length && !roles.includes(verifyUserToken.role)) {
        throw new AppError(httpStatus.FORBIDDEN, 'Forbidden!');
      }
      next();
    } catch (error: any) {
      console.error('🔴 Auth middleware error:', error?.name, error?.message);
      
      // Better error messages for JWT errors
      if (error?.name === 'JsonWebTokenError') {
        return next(new AppError(httpStatus.UNAUTHORIZED, 'invalid token'));
      }
      if (error?.name === 'TokenExpiredError') {
        return next(new AppError(httpStatus.UNAUTHORIZED, 'Token has expired'));
      }
      
      next(error);
    }
  };
};

export default auth;
