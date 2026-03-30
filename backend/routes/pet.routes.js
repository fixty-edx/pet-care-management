import express from 'express';
import Pet from '../models/Pet.model.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// All routes are protected
router.use(protect);

// @route   POST /api/pets
// @desc    Create a new pet
// @access  Private (USER only)
router.post('/', authorize('USER'), async (req, res) => {
    try {
        const petData = {
            ...req.body,
            owner: req.user._id
        };

        const pet = await Pet.create(petData);

        res.status(201).json({
            success: true,
            message: 'Pet created successfully',
            data: pet
        });
    } catch (error) {
        console.error('Create pet error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create pet',
            error: error.message
        });
    }
});

// @route   GET /api/pets
// @desc    Get all pets for logged-in user
// @access  Private (USER only)
router.get('/', authorize('USER'), async (req, res) => {
    try {
        const pets = await Pet.find({ owner: req.user._id, isActive: true })
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: pets.length,
            data: pets
        });
    } catch (error) {
        console.error('Get pets error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pets',
            error: error.message
        });
    }
});

// @route   GET /api/pets/:id
// @desc    Get single pet by ID
// @access  Private
router.get('/:id', async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id).populate('owner', 'name email phone');

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check authorization
        if (req.user.role === 'USER' && pet.owner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to access this pet'
            });
        }

        res.status(200).json({
            success: true,
            data: pet
        });
    } catch (error) {
        console.error('Get pet error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch pet',
            error: error.message
        });
    }
});

// @route   PUT /api/pets/:id
// @desc    Update pet
// @access  Private (Owner only)
router.put('/:id', authorize('USER'), async (req, res) => {
    try {
        let pet = await Pet.findById(req.params.id);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check ownership
        if (pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to update this pet'
            });
        }

        pet = await Pet.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({
            success: true,
            message: 'Pet updated successfully',
            data: pet
        });
    } catch (error) {
        console.error('Update pet error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update pet',
            error: error.message
        });
    }
});

// @route   DELETE /api/pets/:id
// @desc    Delete (deactivate) pet
// @access  Private (Owner only)
router.delete('/:id', authorize('USER'), async (req, res) => {
    try {
        const pet = await Pet.findById(req.params.id);

        if (!pet) {
            return res.status(404).json({
                success: false,
                message: 'Pet not found'
            });
        }

        // Check ownership
        if (pet.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this pet'
            });
        }

        // Soft delete
        pet.isActive = false;
        await pet.save();

        res.status(200).json({
            success: true,
            message: 'Pet deleted successfully'
        });
    } catch (error) {
        console.error('Delete pet error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete pet',
            error: error.message
        });
    }
});

export default router;
