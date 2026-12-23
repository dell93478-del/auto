const cloudinary = require('../config/cloudinary');

async function uploadMedia(filePathOrUrl, folder = 'autoverse') {
  if (!process.env.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY === 'demo_key') {
    return {
      url: filePathOrUrl,
      publicId: `mock_${Date.now()}`,
      folder
    };
  }
  const result = await cloudinary.uploader.upload(filePathOrUrl, { folder });
  return { url: result.secure_url, publicId: result.public_id, folder };
}

module.exports = { uploadMedia };
