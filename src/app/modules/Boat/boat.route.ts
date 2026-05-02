import { UserRoleEnum } from '@prisma/client';
import express from 'express';
import auth from '../../middlewares/auth';
import { BoatController } from './boat.controller';

const router = express.Router();

router
  .route('/')
  .post(
    auth(
      UserRoleEnum.USER,
      UserRoleEnum.ADMIN,
      UserRoleEnum.SUPERADMIN,
      UserRoleEnum.CAPTAIN,
    ),

    BoatController.createBoat,
  )
  .get(BoatController.getBoats);

router.get('/get-boat-for-every-city', BoatController.getBoatForEveryCity);

router.get(
  '/my-boat',
  auth(UserRoleEnum.CAPTAIN),
  BoatController.getMyBoatFromDB,
);

// router.get('/all-trip', auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN), BoatController.getAllTrip);

router.get(
  '/get-captain/:captainId',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  BoatController.getBoatByCaptain,
);

router.get('/:boatId', BoatController.getBoatById);

router.patch(
  '/status/:boatId',
  auth(UserRoleEnum.ADMIN, UserRoleEnum.SUPERADMIN),
  BoatController.updateCreateBoatStatus,
);

router.put('/:boatId', auth(UserRoleEnum.CAPTAIN), BoatController.updateBoats);

router.delete('/:boatId', auth(UserRoleEnum.USER), BoatController.deleteBoat);

// Trip
router.post(
  '/:boatId/create-trip',
  auth(UserRoleEnum.CAPTAIN),
  BoatController.createGroupCharterTrip,
);

router.get(
  '/trip/:tripId',
  auth(UserRoleEnum.CAPTAIN),
  BoatController.getSingleTrip,
);

// update the trip
router.patch(
  '/trip/:tripId',
  auth(UserRoleEnum.CAPTAIN),
  BoatController.updateTrip,
);

router.delete(
  '/trip/:tripId',
  auth(UserRoleEnum.CAPTAIN),
  BoatController.deleteTrip,
);

// // for canceling the subscriptions
// router.get(
//   '/cancel-subscriptions/:customerId',
//   auth(UserRoleEnum.CAPTAIN),
//   BoatController.cancelSubscriptions,
// );

export const BoatRouters = router;
