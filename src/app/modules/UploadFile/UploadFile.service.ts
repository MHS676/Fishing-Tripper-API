import httpStatus from 'http-status'
import AppError from '../../errors/AppError'
import { deleteFromDigitalOceanAWS, uploadToDigitalOceanAWS } from '../../utils/uploadToDigitalOceanAWS';
import path from 'path';
import fs from 'fs';

interface UploadResponse {
  images: string[];
  video?: string;
}

export type TUploadImage = {
  url: string
  filename: string
}

export type TFilePayload = {
  filename: string
  path: string
  alt: string
  fieldname: string
  originalname: string
  encoding: string
  buffer: any
  mimetype: string
  size: number
}

// Check if DigitalOcean is configured
const isDigitalOceanConfigured = () => {
  return !!(
    process.env.DO_SPACE_ENDPOINT &&
    process.env.DO_SPACE_ACCESS_KEY &&
    process.env.DO_SPACE_SECRET_KEY &&
    process.env.DO_SPACE_BUCKET
  );
};

// Local file upload helper
const uploadToLocal = async (file: TFilePayload): Promise<string> => {
  console.log('📁 uploadToLocal called with file:', {
    fieldname: file?.fieldname,
    originalname: file?.originalname,
    filename: file?.filename,
    mimetype: file?.mimetype,
    size: file?.size,
    hasBuffer: !!file?.buffer,
    bufferLength: file?.buffer?.length
  });

  if (!file || !file.buffer) {
    console.error('❌ Invalid file - missing buffer');
    throw new Error('Invalid file: missing buffer');
  }

  const uploadsDir = path.join(process.cwd(), 'uploads', 'images');
  
  // Create directory if it doesn't exist
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Use the filename set by uploadImageForMedia if available (already has .webp extension)
  // Otherwise generate a unique filename
  let filename: string;
  if (file.filename) {
    filename = file.filename;
  } else {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Use mimetype to determine extension
    const ext = file.mimetype === 'image/webp' ? '.webp' : path.extname(file.originalname || '.jpg');
    filename = `${file.fieldname || 'image'}-${uniqueSuffix}${ext}`;
  }
  
  const filePath = path.join(uploadsDir, filename);

  // Write buffer to file
  console.log('📁 Writing file to:', filePath);
  fs.writeFileSync(filePath, file.buffer);
  console.log('✅ File written successfully');

  const baseUrl = process.env.BASE_URL_SERVER || 'http://localhost:3001';
  return `${baseUrl}/uploads/images/${filename}`;
};

// Local file delete helper
const deleteFromLocal = async (fileUrl: string): Promise<void> => {
  try {
    const filename = fileUrl.split('/').pop();
    if (filename) {
      const filePath = path.join(process.cwd(), 'uploads', 'images', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    console.error('Error deleting local file:', error);
  }
};


const uploadMultipleImagesToDigitalOcean = async (
  files: TFilePayload[],
  videoFile: TFilePayload
): Promise<UploadResponse> => {
  console.log('🚀 uploadMultipleImagesToDigitalOcean called');
  console.log('  - files count:', files?.length || 0);
  console.log('  - videoFile:', videoFile ? 'yes' : 'no');

  if ((!files || files.length === 0) && !videoFile) {
    throw new AppError(httpStatus.BAD_REQUEST, 'No files provided for upload');
  }

  const useLocalStorage = !isDigitalOceanConfigured();
  
  console.log('📦 Storage mode:', useLocalStorage ? 'LOCAL' : 'DIGITALOCEAN');

  try {
    const response: UploadResponse = {
      images: [],
    };

    // Upload images if they exist
    if (files && files.length > 0) {
      console.log('📤 Starting image uploads...');
      const imageUploads = await Promise.all(
        files.map(async (file, index) => {
          console.log(`  📄 Processing file ${index + 1}:`, {
            filename: file?.filename,
            hasBuffer: !!file?.buffer,
            bufferLength: file?.buffer?.length
          });
          if (file) {
            try {
              if (useLocalStorage) {
                // Use local storage
                return await uploadToLocal(file);
              } else {
                // Try DigitalOcean, fallback to local on error
                try {
                  const uploadResponse = await uploadToDigitalOceanAWS(file as any);
                  if (uploadResponse.Location) {
                    return uploadResponse.Location;
                  }
                } catch (doError: any) {
                  console.warn('⚠️ DigitalOcean upload failed, falling back to local storage:', doError?.message);
                  return await uploadToLocal(file);
                }
              }
            } catch (error: any) {
              console.error('❌ Failed to upload image:', error?.message || error);
              throw new AppError(
                httpStatus.BAD_REQUEST,
                'Failed to upload image',
              );
            }
          }
        })
      );
      response.images = imageUploads.filter(url => url !== undefined) as string[];
    }

    // Upload video file if it exists
    if (videoFile) {
      try {
        if (useLocalStorage) {
          response.video = await uploadToLocal(videoFile);
        } else {
          try {
            const videoUploadResponse = await uploadToDigitalOceanAWS(videoFile as any);
            if (videoUploadResponse.Location) {
              response.video = videoUploadResponse.Location;
            }
          } catch (doError: any) {
            console.warn('⚠️ DigitalOcean video upload failed, falling back to local storage:', doError?.message);
            response.video = await uploadToLocal(videoFile);
          }
        }
      } catch (error: any) {
        console.error('Failed to upload video:', error?.message || error);
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Failed to upload video',
        );
      }
    }

    return response;
  } catch (error: any) {
    console.error('❌ Failed to upload files:', error?.message || error);
    console.error('❌ Error stack:', error?.stack);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Failed to upload files',
    );
  }
};

const deleteFileFromDigitalOcean = async (url: string) => {
  try {
    // Check if it's a local file
    if (url.includes('/uploads/images/')) {
      await deleteFromLocal(url);
    } else {
      await deleteFromDigitalOceanAWS(url);
    }
  } catch (error) {
    console.error('Failed to delete file:', error);
    throw new AppError(
      httpStatus.BAD_REQUEST,
      'Failed to delete file',
    );
  }
}

export const UploadServiceServices = {
  uploadMultipleImagesToDigitalOcean,
  deleteFileFromDigitalOcean
}
