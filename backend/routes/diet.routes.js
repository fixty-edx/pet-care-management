import express from 'express';
import Diet from '../models/Diet.model.js';
import FeedingLog from '../models/FeedingLog.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
router.use(protect);

// Create diet plan
router.post('/', async (req, res) => {
    try {
        const dietData = {
            ...req.body,
            createdBy: req.user._id
        };

        const diet = await Diet.create(dietData);
        await diet.populate('pet');

        res.status(201).json({
            success: true,
            message: 'Diet plan created successfully',
            data: diet
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create diet plan', error: error.message });
    }
});

// Get diet plans for a pet
router.get('/pet/:petId', async (req, res) => {
    try {
        const diets = await Diet.find({ pet: req.params.petId })
            .populate('createdBy')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, count: diets.length, data: diets });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch diet plans', error: error.message });
    }
});

// Get active diet plan
router.get('/active/:petId', async (req, res) => {
    try {
        const activeDiet = await Diet.findOne({
            pet: req.params.petId,
            isActive: true
        }).populate('createdBy');

        res.status(200).json({ success: true, data: activeDiet });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch active diet plan', error: error.message });
    }
});

// Create feeding log
router.post('/log', async (req, res) => {
    try {
        const logData = {
            ...req.body,
            loggedBy: req.user._id
        };

        const feedingLog = await FeedingLog.create(logData);
        await feedingLog.populate(['pet', 'diet']);

        res.status(201).json({
            success: true,
            message: 'Feeding log created successfully',
            data: feedingLog
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to create feeding log', error: error.message });
    }
});

// Get feeding logs for a pet
router.get('/logs/:petId', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        let query = { pet: req.params.petId };

        if (startDate && endDate) {
            query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
        }

        const feedingLogs = await FeedingLog.find(query)
            .populate('diet loggedBy')
            .sort({ date: -1 });

        res.status(200).json({ success: true, count: feedingLogs.length, data: feedingLogs });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch feeding logs', error: error.message });
    }
});

export default router;
