import multer from 'multer';

const storage = multer.memoryStorage();

export const upload = multer({
  storage: storage,
  limits: { fileSize: 250 * 1024 * 1024 }, // 250 MB max as it is also defined in nginx
}).fields([
  { name: 'thumbnail', maxCount: 1 }, // Single thumbnail
  { name: 'video', maxCount: 1 }, // video
  { name: 'images', maxCount: 10 }, // Multiple images (max 10)
]);

export const fileUploader = {
  upload,
};
