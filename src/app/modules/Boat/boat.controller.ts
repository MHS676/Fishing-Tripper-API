import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import pickValidFields from '../../utils/pickValidFields';
import sendResponse from '../../utils/sendResponse';
import { BoatService } from './service/boat.service';

const createBoat = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.createBoat(req.user?.id, req.body);

    sendResponse(res, {
      statusCode: httpStatus.CREATED,
      message: 'Boat Created Successfully',
      data: result,
    });
  },
);

const updateCreateBoatStatus = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.updateCreateBoatStatus(
      req.user?.id,
      req?.params.boatId,
      req.body,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat Approval Status Update Successfully',
      data: result,
    });
  },
);

const getBoats = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const options = pickValidFields(req.query, [
      'page',
      'limit',
      'sortBy',
      'sortOrder',
    ]);
    const filter = pickValidFields(req.query, [
      'startDate',
      'endDate',
      'guests',
      'h_t_l',
      'l_t_h',
      'sharedBooking',
      'city',
      'searchTerm',
      'charterType',
    ]);

    const result = await BoatService.getBoats({
      params: filter,
      options,
    });

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat retrieved Successfully',
      data: result,
    });
  },
);

const updateBoats = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.updateBoats(
      req.user?.id,
      req?.params.boatId,
      req.body,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat Update Successfully',
      data: result,
    });
  },
);

const deleteBoat = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.deleteBoat(
      req.user?.id,
      req?.params.boatId,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat deleted Successfully',
      data: result,
    });
  },
);

const getBoatById = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.getBoatById(req?.params.boatId);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat retrieved Successfully',
      data: result,
    });
  },
);

const deleteTrip = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.deleteTrip(
      req?.user?.id,
      req?.params.tripId,
    );

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Trip deleted Successfully',
      data: result,
    });
  },
);

const getMyBoatFromDB = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const userID = req.user.id;

    const result = await BoatService.getMyBoatFromDB(userID);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat retrieved Successfully',
      data: result,
    });
  },
);

const getBoatByCaptain = catchAsync(
  async (req: Request & { user?: any }, res: Response) => {
    const result = await BoatService.getBoatByCaptain(req.params.captainId);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      message: 'Boat retrieved Successfully',
      data: result,
    });
  },
);

// const getAllTrip = catchAsync(async (req: Request & { user?: any }, res: Response) => {
//   const options = pickValidFields(req.query, ['page', 'limit', 'sortBy', 'sortOrder']);
//   const result = await BoatService.getAllTrip(req.user?.id, options, req.query);

//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     message: 'Trip retrieved Successfully',
//     data: result,
//   });
// });

const getBoatForEveryCity = async (
  req: Request & { user?: any },
  res: Response,
) => {
  const result = await BoatService.getBoatForEveryCity();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Boat retrieved successfully',
    data: result,
  });
};

// Get single trip
const getSingleTrip = catchAsync(async (req, res) => {
  const { tripId } = req.params;
  const result = await BoatService.getSingleTripFromDb(tripId);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Subscriptions canceled successfully',
    data: result,
  });
});

// Update trip
const updateTrip = catchAsync(async (req: Request & { user?: any }, res) => {
  const { tripId } = req.params;
  const userId = req.user.id;
  const data = req.body;
  const result = await BoatService.updateTripFromDB(tripId, userId, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Subscriptions canceled successfully',
    data: result,
  });
});

const createGroupCharterTrip = catchAsync(async (req: Request & { user?: any }, res) => {
  const { boatId } = req.params;
  const userId = req.user.id;
  const data = req.body;
  const result = await BoatService.createGroupCharterTrip(userId, boatId, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Group charter trip created successfully',
    data: result,
  });
});

export const BoatController = {
  createBoat,
  updateCreateBoatStatus,
  updateBoats,
  deleteBoat,
  getBoats,
  getBoatById,
  deleteTrip,
  getMyBoatFromDB,
  getBoatByCaptain,
  getBoatForEveryCity,
  getSingleTrip,
  updateTrip,
  createGroupCharterTrip,
};
