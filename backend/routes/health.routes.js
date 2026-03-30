import express from 'express';
import HealthRecord from '../models/HealthRecord.model.js';
import Pet from '../models/Pet.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

// Create health record
router.post('/', async (req, res) => {
    try {
        const healthData = {
            ...req.body,
            createdBy: req.user._id
        };

        const healthRecord = await HealthRecord.create(healthData);
        await healthRecord.populate(['pet', 'clinic']);

        res.status(201).json({
            success: true,
            message: 'Health record created successfully',
            data: healthRecord
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create health record', error: error.message });
    }
});

// Get health records for a pet
router.get('/pet/:petId', async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.petId);

        if (!pet) {
            return res.status(404).json({ success: false, message: 'Pet not found' });
        }

        const healthRecords = await HealthRecord.find({ pet: req.params.petId })
            .populate('clinic createdBy')
            .sort({ date: -1 });

        res.status(200).json({ success: true, count: healthRecords.length, data: healthRecords });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch health records', error: error.message });
    }
});

// Get single health record
router.get('/:id', async (req, res) => {
    try {
        const healthRecord = await HealthRecord.findById(req.params.id)
            .populate('pet clinic createdBy');

        if (!healthRecord) {
            return res.status(404).json({ success: false, message: 'Health record not found' });
        }

        res.status(200).json({ success: true, data: healthRecord });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch health record', error: error.message });
    }
});

// Update health record
router.put('/:id', async (req, res) => {
    try {
        const healthRecord = await HealthRecord.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('pet clinic');

        if (!healthRecord) {
            return res.status(404).json({ success: false, message: 'Health record not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Health record updated successfully',
            data: healthRecord
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update health record', error: error.message });
    }
});

export default router;
