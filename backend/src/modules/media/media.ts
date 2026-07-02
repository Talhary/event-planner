import { Router } from 'express';
import crypto from 'crypto';
import { authenticateToken } from '../../middleware/auth';

const router = Router();

router.post('/signed-url', authenticateToken, async (req, res, next) => {
  try {
    const timestamp = Math.round(new Date().getTime() / 1000);
    const apiSecret = process.env.CLOUDINARY_API_SECRET || 'api_secret';
    const apiKey = process.env.CLOUDINARY_API_KEY || 'api_key';
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || 'cloud_name';

    // Parameters to sign (must be sorted alphabetically)
    const folder = 'evently';
    const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;

    const hash = crypto.createHash('sha1');
    hash.update(paramsToSign + apiSecret);
    const signature = hash.digest('hex');

    res.json({
      success: true,
      data: {
        signature,
        timestamp,
        apiKey,
        cloudName,
        folder,
        uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
