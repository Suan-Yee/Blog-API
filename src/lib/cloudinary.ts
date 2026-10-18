import { v2 as cloudinary } from 'cloudinary';
import { logger } from '@/lib/winston';
import config from '@/config';
import type { UploadApiResponse } from 'cloudinary';

cloudinary.config({
    cloud_name: config.CLOUDINARY_NAME,
    api_key: config.CLOUDINARY_API_KEY,
    api_secret: config.CLOUDINARY_API_SECRET,
    secure: config.NODE_ENV === 'production',
});

const uploadToCloudinary = (
    buffer: Buffer,
    publicId?: string,
): Promise<UploadApiResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                resource_type: 'image',
                folder: 'blog-api',
                ...(publicId ? { public_id: publicId } : {}),
                transformation: [{ quality: 'auto' }],
            },
            (error, result) => {
                if (error) {
                    logger.error('Error uploading image to Cloudinary', error);
                    reject(error);
                    return;
                }

                if (!result) {
                    reject(new Error('Cloudinary did not return an upload result'));
                    return;
                }

                resolve(result);
            },
        );

        uploadStream.end(buffer);
    });
};

export { cloudinary };
export default uploadToCloudinary;
