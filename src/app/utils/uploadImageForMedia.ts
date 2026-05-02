import { NextFunction, Request, Response } from 'express'
import sharp from 'sharp'
import { upload } from './fileUploader'

export const uploadImagesForMedia = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  upload(req, res, async (err: any) => {
    if (err) {
      console.error('❌ Multer error:', err.message);
      return res.status(400).json({ message: err.message })
    }

    // Debug: Log what was received
    console.log('📥 Files received:', req.files ? Object.keys(req.files) : 'none');
    console.log('📥 Body:', req.body);

    try {
      const processedImages: Express.Multer.File[] = []
      let processedVideo: Express.Multer.File | null = null

      if (req.files) {
        if ('images' in req.files && req.files.images) {
          console.log('📥 Images count:', req.files.images.length);
          for (const [index, imageFile] of req.files.images.entries()) {
            const altText = req.body.alt || 'image'
            const sanitizedAlt = altText
              .replace(/[^a-z0-9]/gi, '_')
              .toLowerCase()
            const outputFileName = `${sanitizedAlt}_image_${index}_${Date.now()}.webp`

            // Convert image to webp and update the buffer
            const webpBuffer = await sharp(imageFile.buffer).webp({ quality: 80 }).toBuffer();
            imageFile.buffer = webpBuffer;
            imageFile.filename = outputFileName
            imageFile.mimetype = 'image/webp';
            processedImages.push(imageFile)
          }
        }

        if ('video' in req.files && req.files.video?.[0]) {
          const videoFile = req.files.video[0]
          const altText = req.body.title || 'thumbnail' 
          const sanitizedAlt = altText.replace(/[^a-z0-9]/gi, '_').toLowerCase()
          const outputFileName = `${sanitizedAlt}_video_${Date.now()}.mp4`
          videoFile.filename = outputFileName

          processedVideo = videoFile
        }
      }

      if (processedImages.length === 0) {
        return res.status(400).json({ message: 'No Image files uploaded.' })
      }
      req.body.images = processedImages
      
      if (processedVideo) {
        req.body.video = processedVideo
      }

      next()
    } catch (error) {
      res.status(500).json({
        message: 'Error processing images',
        error: (error as any).message,
      })
    }
  })
}
