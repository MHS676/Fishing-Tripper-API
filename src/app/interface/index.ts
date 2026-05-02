import { UserRoleEnum } from '@prisma/client';
import { JwtPayload } from 'jsonwebtoken';

/* JWT Payload */
export interface I_GlobalJwtPayload extends JwtPayload {
  id: string;
  email: string;
  role: UserRoleEnum;
}
