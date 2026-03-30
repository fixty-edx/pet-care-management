import express from 'express';
import Appointment from '../models/Appointment.model.js';
import Pet from '../models/Pet.model.js';
import Clinic from '../models/Clinic.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

// Create appointment
router.post('/', authorize('USER'), async (req, res) => {
    try {
        const appointmentData = {
            ...req.body,
            owner: req.user._id
        };

        // Verify pet ownership
        const pet = await Pet.findById(req.body.pet);
        if (!pet || pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized' });
        }

        const appointment = await Appointment.create(appointmentData);
        await appointment.populate(['pet', 'clinic']);

        res.status(201).json({
            success: true,
            message: 'Appointment created successfully',
            data: appointment
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create appointment', error: error.message });
    }
});

// Get appointments (user or clinic)
router.get('/', async (req, res) => {
    try {
        let query = {};

        if (req.user.role === 'USER') {
            query.owner = req.user._id;
        } else if (req.user.role === 'CLINIC') {
            const clinic = await Clinic.findOne({ userId: req.user._id });
            if (clinic) query.clinic = clinic._id;
        }

        const appointments = await Appointment.find(query)
            .populate('pet owner clinic')
            .sort({ appointmentDate: -1 });

        res.status(200).json({ success: true, count: appointments.length, data: appointments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch appointments', error: error.message });
    }
});

// Get single appointment
router.get('/:id', async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate('pet owner clinic');

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        res.status(200).json({ success: true, data: appointment });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch appointment', error: error.message });
    }
});

// Update appointment status
router.put('/:id/status', async (req, res) => {
    try {
        const { status, clinicNotes } = req.body;

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status, clinicNotes },
            { new: true, runValidators: true }
        ).populate('pet owner clinic');

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Appointment updated successfully',
            data: appointment
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update appointment', error: error.message });
    }
});

// Cancel appointment
router.put('/:id/cancel', async (req, res) => {
    try {
        const { cancellationReason } = req.body;

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            {
                status: 'Cancelled',
                cancelledBy: req.user._id,
                cancellationReason
            },
            { new: true }
        );

        if (!appointment) {
            return res.status(404).json({ success: false, message: 'Appointment not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully',
            data: appointment
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to cancel appointment', error: error.message });
    }
});

export default router;
