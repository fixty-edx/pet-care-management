import express from 'express';
import Clinic from '../models/Clinic.model.js';
import User from '../models/User.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

// Get all clinics
router.get('/', async (req, res) => {
    try {
        const { city, specialization, isVerified } = req.query;
        let query = {};

        if (city) query['address.city'] = new RegExp(city, 'i');
        if (specialization) query.specialization = specialization;
        if (isVerified !== undefined) query.isVerified = isVerified === 'true';

        const clinics = await Clinic.find(query)
            .populate('userId', 'name email phone')
            .sort({ rating: -1 });

        res.status(200).json({ success: true, count: clinics.length, data: clinics });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch clinics', error: error.message });
    }
});

// Get single clinic
router.get('/:id', async (req, res) => {
    try {
        const clinic = await Clinic.findById(req.params.id)
            .populate('userId', 'name email phone');

        if (!clinic) {
            return res.status(404).json({ success: false, message: 'Clinic not found' });
        }

        res.status(200).json({ success: true, data: clinic });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch clinic', error: error.message });
    }
});

// Update clinic profile
router.put('/profile', authorize('CLINIC'), async (req, res) => {
    try {
        const clinic = await Clinic.findOneAndUpdate(
            { userId: req.user._id },
            req.body,
            { new: true, runValidators: true }
        );

        if (!clinic) {
            return res.status(404).json({ success: false, message: 'Clinic not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Clinic profile updated successfully',
            data: clinic
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update clinic profile', error: error.message });
    }
});

// Get my clinic (for logged-in clinic user)
router.get('/my/profile', authorize('CLINIC'), async (req, res) => {
    try {
        const clinic = await Clinic.findOne({ userId: req.user._id })
            .populate('userId', 'name email phone');

        if (!clinic) {
            return res.status(404).json({ success: false, message: 'Clinic profile not found' });
        }

        res.status(200).json({ success: true, data: clinic });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch clinic profile', error: error.message });
    }
});

export default router;
