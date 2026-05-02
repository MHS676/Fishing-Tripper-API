import { RequestHandler } from 'express'
import httpStatus from 'http-status'
import catchAsync from '../../utils/catchAsync'
import sendResponse from '../../utils/sendResponse'
import { UploadServiceServices } from './UploadFile.service'

const uploadMultipleImages: RequestHandler = catchAsync(async (req, res) => {
  console.log('🎯 Controller received:');
  console.log('  - images:', req.body.images ? `${req.body.images.length} files` : 'none');
  console.log('  - video:', req.body.video ? 'yes' : 'none');
  
  if (req.body.images && req.body.images.length > 0) {
    console.log('  - First image details:', {
      fieldname: req.body.images[0]?.fieldname,
      filename: req.body.images[0]?.filename,
      mimetype: req.body.images[0]?.mimetype,
      hasBuffer: !!req.body.images[0]?.buffer,
      bufferLength: req.body.images[0]?.buffer?.length
    });
  }
  
  const result = await UploadServiceServices.uploadMultipleImagesToDigitalOcean(
    req.body.images, req.body.video
  )
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Images uploaded successfully',
    data: result,
  })
})

const deleteFileFromDigitalOcean: RequestHandler = catchAsync(async (req, res) => {
  const result = await UploadServiceServices.deleteFileFromDigitalOcean(req.body.url)
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'File deleted successfully',
    data: result,
  })
})  

export const UploadImageControllers = {
  uploadMultipleImages,
  deleteFileFromDigitalOcean
}
