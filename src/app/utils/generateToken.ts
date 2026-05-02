import jwt, { Secret, SignOptions } from 'jsonwebtoken';
import { I_GlobalJwtPayload } from '../interface';

export const generateToken = (
  payload: I_GlobalJwtPayload,
  secret: Secret,
  expiresIn: string
) => {
  const options: SignOptions = {
    algorithm: 'HS256',
    expiresIn: expiresIn as any,
  };
  const token = jwt.sign(payload, secret, options);
  return token;
};
