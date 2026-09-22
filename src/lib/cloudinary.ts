import { v2 as cloudinary } from 'cloudinary';

// Cloudinary lê automaticamente de process.env.CLOUDINARY_URL
// Formato: cloudinary://API_KEY:API_SECRET@CLOUD_NAME

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_URL?.split('@')[1],
  api_key: process.env.CLOUDINARY_URL?.split('://')[1].split(':')[0],
  api_secret: process.env.CLOUDINARY_URL?.split(':')[2].split('@')[0],
  secure: true,
});

if (!process.env.CLOUDINARY_URL) {
  console.warn('[Cloudinary] CLOUDINARY_URL não configurada no .env');
}

export { cloudinary };

export async function uploadBase64ToCloudinary(
  base64Data: string,
  folder: string,
  publicId: string
): Promise<string> {
  if (!process.env.CLOUDINARY_URL) {
    console.error('[Cloudinary Debug] CLOUDINARY_URL é:', process.env.CLOUDINARY_URL);
    throw new Error('Cloudinary não configurado. Verifique CLOUDINARY_URL no .env');
  }

  const result = await cloudinary.uploader.upload(base64Data, {
    folder,
    public_id: publicId,
    resource_type: 'image',
    overwrite: true,
    transformation: [
      { width: 1280, height: 720, crop: 'limit' },
      { quality: 'auto:good' },
      { fetch_format: 'auto' },
    ],
  });

  return result.secure_url;
}
