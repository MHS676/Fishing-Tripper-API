import express from 'express'
import { UploadImageControllers } from './UploadFile.controller'
import { uploadImagesForMedia } from '../../utils/uploadImageForMedia'
import auth from '../../middlewares/auth'

const router = express.Router()

router.post(
  '/upload',
  auth('USER', 'CAPTAIN'),
  uploadImagesForMedia,
  UploadImageControllers.uploadMultipleImages,
)

router.post(
  '/delete-file',
  auth('USER', 'CAPTAIN'),
  UploadImageControllers.deleteFileFromDigitalOcean,
)

export const FileUploadRoute = router
