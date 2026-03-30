import express from 'express';
import User from '../models/User.model.js';
import Clinic from '../models/Clinic.model.js';
import Pet from '../models/Pet.model.js';
import Appointment from '../models/Appointment.model.js';
import HealthRecord from '../models/HealthRecord.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes require admin authorization
router.use(protect);
router.use(authorize('ADMIN'));

// Dashboard stats
router.get('/stats', async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'USER' });
        const totalClinics = await Clinic.countDocuments();
        const totalPets = await Pet.countDocuments();
        const totalAppointments = await Appointment.countDocuments();
        const pendingVerifications = await Clinic.countDocuments({ isVerified: false });

        res.status(200).json({
            success: true,
            data: {
                totalUsers,
                totalClinics,
                totalPets,
                totalAppointments,
                pendingVerifications
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch stats', error: error.message });
    }
});

// Get all users
router.get('/users', async (req, res) => {
    try {
        const { role } = req.query;
        let query = { role: { $ne: 'ADMIN' } };

        if (role && role !== 'all') {
            query.role = role;
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: users.length, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch users', error: error.message });
    }
});

// Update user (generic) - handles activation/deactivation
router.put('/users/:id', async (req, res) => {
    try {
        const { isActive } = req.body;

        const user = await User.findByIdAndUpdate(
            req.params.id,
            { isActive },
            { new: true }
        ).select('-password');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.status(200).json({
            success: true,
            message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
            data: user
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update user', error: error.message });
    }
});

// Get all clinics
router.get('/clinics', async (req, res) => {
    try {
        const clinics = await Clinic.find()
            .populate('userId', 'name email phone')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: clinics.length, data: clinics });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch clinics', error: error.message });
    }
});

// Verify clinic
router.put('/clinics/:id/verify', async (req, res) => {
    try {
        const clinic = await Clinic.findByIdAndUpdate(
            req.params.id,
            { isVerified: true },
            { new: true }
        );

        if (!clinic) {
            return res.status(404).json({ success: false, message: 'Clinic not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Clinic verified successfully',
            data: clinic
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to verify clinic', error: error.message });
    }
});

export default router;
