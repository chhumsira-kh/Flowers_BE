import Banner from '../models/Banner.js'
import { uploadImageBuffer } from '../services/cloudinary.service.js'

export const listBanner = async(req, res) => {
    try{
        const banners = await Banner.findAll();
        return res.status(200).json({
            success: true,
            message:'list banner',
            data: banners,
        });
    }catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve products',
      error: error.message,
    });
    }
};
export const createBanner = async (req, res) => {
    try {
        const { banner_name } = req.body
        const { file } = req

        if (!banner_name || !file) {
            return res.status(400).json({
                success: false,
                message: 'Title and image are required',
            })
        }

        // Upload to Cloudinary
        const result = await uploadImageBuffer(file.buffer, { folder: 'banners' })

        const banner = await Banner.create({
            banner_name,
            banner_image: result.url,
        })

        return res.status(201).json({
            success: true,
            message: 'Banner created successfully',
            data: banner,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to create banner',
            error: error.message,
        })
    }

}
