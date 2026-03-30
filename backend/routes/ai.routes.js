import express from 'express';
import AIService from '../services/ai.service.js';
import Pet from '../models/Pet.model.js';
import HealthRecord from '../models/HealthRecord.model.js';
import Vaccination from '../models/Vaccination.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   POST /api/ai/feeding-schedule/:petId
// @desc    Generate AI feeding schedule for a pet
// @access  Private
router.post('/feeding-schedule/:petId', async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.petId);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check authorization
        if (req.user.role === 'USER' && pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const feedingSchedule = await AIService.generateFeedingSchedule(pet);

        res.status(200).json({
            success: true,
            message: 'Feeding schedule generated successfully',
            data: feedingSchedule
        });
    } catch (error) {
        console.error('AI feeding schedule error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate feeding schedule',
            error: error.message
        });
    }
});

// @route   POST /api/ai/health-risk/:petId
// @desc    Predict health risks for a pet
// @access  Private
router.post('/health-risk/:petId', async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.petId);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check authorization
        if (req.user.role === 'USER' && pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Get recent health history
        const healthHistory = await HealthRecord.find({ pet: req.params.petId })
            .sort({ date: -1 })
            .limit(10);

        const riskPrediction = await AIService.predictHealthRisks(pet, healthHistory);

        res.status(200).json({
            success: true,
            message: 'Health risk prediction completed',
            data: riskPrediction
        });
    } catch (error) {
        console.error('AI health risk error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to predict health risks',
            error: error.message
        });
    }
});

// @route   POST /api/ai/vaccination-plan/:petId
// @desc    Generate vaccination plan
// @access  Private
router.post('/vaccination-plan/:petId', async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.petId);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check authorization
        if (req.user.role === 'USER' && pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        // Get vaccination history
        const vaccinationHistory = await Vaccination.find({ pet: req.params.petId })
            .sort({ administeredDate: -1 });

        const vaccinationPlan = await AIService.generateVaccinationPlan(pet, vaccinationHistory);

        res.status(200).json({
            success: true,
            message: 'Vaccination plan generated successfully',
            data: vaccinationPlan
        });
    } catch (error) {
        console.error('AI vaccination plan error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate vaccination plan',
            error: error.message
        });
    }
});

// @route   POST /api/ai/analyze-symptoms/:petId
// @desc    Analyze symptoms
// @access  Private
router.post('/analyze-symptoms/:petId', async (req, res) => {
    try {
        const { symptoms } = req.body;

        if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide symptoms as an array'
            });
        }

        const pet = await Pet.findById(req.params.petId);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check authorization
        if (req.user.role === 'USER' && pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        const analysis = await AIService.analyzeSymptoms(symptoms, pet);

        res.status(200).json({
            success: true,
            message: 'Symptom analysis completed',
            data: analysis
        });
    } catch (error) {
        console.error('AI symptom analysis error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to analyze symptoms',
            error: error.message
        });
    }
});

// @route   POST /api/ai/chatbot
// @desc    AI pet care chatbot
// @access  Private
router.post('/chatbot', async (req, res) => {
    try {
        const { message, petId } = req.body;

        if (!message) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a message'
            });
        }

        let context = {};

        if (petId) {
            const pet = await Pet.findById(petId);
            if (pet) {
                context.petData = pet;
            }
        }

        const response = await AIService.chatbot(message, context);

        res.status(200).json({
            success: true,
            data: {
                message: response
            }
        });
    } catch (error) {
        console.error('AI chatbot error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to get chatbot response',
            error: error.message
        });
    }
});

export default router;
