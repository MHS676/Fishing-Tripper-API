import express from 'express';
import { AuthRouters } from '../modules/Auth/auth.routes';
import { BoatRouters } from '../modules/Boat/boat.route';
import { BookingRoutes } from '../modules/Booking/Booking.route';
import { DocsRoutes } from '../modules/Docs/docs.routes';
import { FileUploadRoute } from '../modules/UploadFile/UploadFile.route';
import { UserRouters } from '../modules/User/user.routes';
// TODO: Add mail routes
// import { MailRoutes } from '../modules/Mail/mail.routes';

const router = express.Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: AuthRouters,
  },
  {
    path: '/users',
    route: UserRouters,
  },
  {
    path: '/boat',
    route: BoatRouters,
  },
  {
    path: '/booking',
    route: BookingRoutes,
  },
  {
    path: '/file',
    route: FileUploadRoute,
  },
  {
    path: '/docs',
    route: DocsRoutes,
  },
  // TODO: Implement mail route for contact form
  // {
  //   path: '/mail',
  //   route: MailRoutes,
  // },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
