import express from 'express';
import Vaccination from '../models/Vaccination.model.js';
import Pet from '../models/Pet.model.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

// Create vaccination record
router.post('/', async (req, res) => {
    try {
        const vaccinationData = {
            ...req.body,
            administeredBy: req.user._id
        };

        const vaccination = await Vaccination.create(vaccinationData);
        await vaccination.populate(['pet', 'clinic']);

        res.status(201).json({
            success: true,
            message: 'Vaccination record created successfully',
            data: vaccination
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create vaccination record', error: error.message });
    }
});

// Get vaccinations for a pet
router.get('/pet/:petId', async (req, res) => {
    try {
        const vaccinations = await Vaccination.find({ pet: req.params.petId })
            .populate('clinic administeredBy')
            .sort({ administeredDate: -1 });

        res.status(200).json({ success: true, count: vaccinations.length, data: vaccinations });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch vaccinations', error: error.message });
    }
});

// Get upcoming vaccinations
router.get('/upcoming/:petId', async (req, res) => {
    try {
        const today = new Date();
        const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));

        const upcomingVaccinations = await Vaccination.find({
            pet: req.params.petId,
            nextDueDate: { $gte: today, $lte: thirtyDaysFromNow },
            status: { $ne: 'Completed' }
        }).populate('clinic');

        res.status(200).json({ success: true, count: upcomingVaccinations.length, data: upcomingVaccinations });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch upcoming vaccinations', error: error.message });
    }
});

// Update vaccination
router.put('/:id', async (req, res) => {
    try {
        const vaccination = await Vaccination.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('pet clinic');

        if (!vaccination) {
            return res.status(404).json({ success: false, message: 'Vaccination record not found' });
        }

        res.status(200).json({
            success: true,
            message: 'Vaccination record updated successfully',
            data: vaccination
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update vaccination record', error: error.message });
    }
});

export default router;
