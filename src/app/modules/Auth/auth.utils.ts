import { CookieOptions, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import config from '../../../config';
import { I_GlobalJwtPayload } from '../../interface';

// Generate the password reset token
export const generatePasswordResetToken = (jwtPayload: string) => {
  return jwt.sign({ id: jwtPayload }, config.jwt.password_reset_secret as any, {
    expiresIn: config.jwt.password_reset_expires_in as any,
  });
};

// Generate the token for both access and refresh token
export const createCookie = (
  jwtPayload: I_GlobalJwtPayload,
  cookieType: 'Access' | 'Refresh',
) => {
  const jwtToken =
    cookieType === 'Access'
      ? config.jwt.access_secret
      : config.jwt.refresh_secret;

  const jwtTokenExpiry =
    cookieType === 'Access'
      ? config.jwt.access_expires_in
      : config.jwt.refresh_expires_in;

  return jwt.sign(jwtPayload, jwtToken as string, {
    expiresIn: jwtTokenExpiry as any, // 1 day of expiry
  });
};

const cookieOptions = {
  secure: config.env === 'production',
  sameSite: config.env === 'production' ? 'none' : ('strict' as const),
  path: '/',
};
// Shared configuration
const getCookieConfig = {
  getAccessTokenName: (): string => 'token',

  getRefreshTokenName: () => 'refresh_token',

  clearOptions: {
    ...cookieOptions,
  },

  accessTokenOptions: (token: string) => ({
    httpOnly: true,
    ...cookieOptions,
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  }),

  refreshTokenOptions: (token: string) => ({
    httpOnly: true,
    ...cookieOptions,
    maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
  }),
};

// Setting tokens
export const setAccessToken = async (
  res: Response,
  token: string,
): Promise<Response> => {
  const cookieName = getCookieConfig.getAccessTokenName();

  return res.cookie(
    cookieName,
    token,
    getCookieConfig.accessTokenOptions(token) as any,
  );
};

export const setRefreshToken = async (
  res: Response,
  token: string,
): Promise<Response> => {
  const cookieName = getCookieConfig.getRefreshTokenName();
  return res.cookie(
    cookieName,
    token,
    getCookieConfig.refreshTokenOptions(token) as any,
  );
};

// Resetting tokens
export const resetAccessToken = (req: Request, res: Response): void => {
  const cookieName = getCookieConfig.getAccessTokenName();
  if (req.cookies[cookieName]) {
    res.clearCookie(cookieName, getCookieConfig.clearOptions as CookieOptions);
  }
};

export const resetRefreshToken = (req: Request, res: Response): void => {
  const cookieName = getCookieConfig.getRefreshTokenName();
  if (req.cookies[cookieName]) {
    res.clearCookie(cookieName, getCookieConfig.clearOptions as CookieOptions);
  }
};

// Utility to reset both tokens
export const resetAllTokens = (req: Request, res: Response): void => {
  resetAccessToken(req, res);
  resetRefreshToken(req, res);
};
