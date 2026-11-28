const fs = require('fs');
const { v2: cloudinary } = require('cloudinary');

const isConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

/**
 * Upload an image file to Cloudinary when configured, otherwise keep local /uploads URL.
 */
const uploadEventImage = async (file) => {
  if (!file) return null;

  if (isConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'eventsphere/banners',
        resource_type: 'image',
      });
      fs.unlink(file.path, () => {});
      return result.secure_url;
    } catch (err) {
      console.warn('Cloudinary upload failed, falling back to local storage:', err.message);
    }
  }

  return `/uploads/${file.filename}`;
};

module.exports = { uploadEventImage };
