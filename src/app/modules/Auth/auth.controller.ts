import httpStatus from 'http-status';
import { queueEmail } from '../../queue/queues/email/email-service';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { AuthServices } from './auth.service';
import { setAccessToken } from './auth.utils';

const loginUser = catchAsync(async (req, res) => {
  const result = await AuthServices.loginUserFromDB(req.body);

  await setAccessToken(res, result.accessToken);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'User logged in successfully',
    data: result,
  });
});

const sendEmailWithToken = catchAsync(async (req, res) => {
  const result = await AuthServices.sendEmailWithToken(req.body.email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Send Email with token successfully',
    data: result,
  });
});

const verify = catchAsync(async (req, res) => {
  const token = typeof req.query.token === 'string' ? req.query.token : '';
  const result = await AuthServices.verify(token);

  res.send(result?.html);
});

const resetPassword = catchAsync(async (req, res) => {
  const result = await AuthServices.resetPassword(
    req.body.newPassword,
    req.body.token,
  );
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Password Update successfully',
    data: result,
  });
});

const sendEmail = catchAsync(async (req, res) => {
  const { to, subject, message } = req.body;
  if (!to || !subject || !message) {
    throw new Error('All fields are required');
  }

  const result = await queueEmail({
    to,
    subject,
    html: message,
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    message: 'Email sent successfully',
    data: result,
  });
});

export const AuthControllers = {
  loginUser,
  sendEmailWithToken,
  verify,
  resetPassword,
  sendEmail,
};
