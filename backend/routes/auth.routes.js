import express from 'express';
import User from '../models/User.model.js';
import Clinic from '../models/Clinic.model.js';
import { generateToken, adminAuth } from '../middleware/auth.middleware.js';

const router = express.Router();

// @route   POST /api/auth/register/user
// @desc    Register a new pet owner (USER)
// @access  Public
router.post('/register/user', async (req, res) => {
    try {
        const { name, email, password, phone, address } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            password,
            phone,
            address,
            role: 'USER'
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone
                },
                token
            }
        });
    } catch (error) {
        console.error('User registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: error.message
        });
    }
});

// @route   POST /api/auth/register/clinic
// @desc    Register a new clinic/veterinarian
// @access  Public
router.post('/register/clinic', async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            phone,
            clinicName,
            licenseNumber,
            specialization,
            address,
            workingHours
        } = req.body;

        // Validation
        if (!name || !email || !password || !clinicName || !licenseNumber) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Check if license number exists
        const licenseExists = await Clinic.findOne({ licenseNumber });
        if (licenseExists) {
            return res.status(400).json({
                success: false,
                message: 'Clinic with this license number already exists'
            });
        }

        // Create user account
        const user = await User.create({
            name,
            email,
            password,
            phone,
            address,
            role: 'CLINIC'
        });

        // Create clinic profile
        const clinic = await Clinic.create({
            userId: user._id,
            clinicName,
            licenseNumber,
            specialization: specialization || ['General'],
            address,
            phone,
            email,
            workingHours: workingHours || {
                monday: { open: '09:00', close: '18:00', isOpen: true },
                tuesday: { open: '09:00', close: '18:00', isOpen: true },
                wednesday: { open: '09:00', close: '18:00', isOpen: true },
                thursday: { open: '09:00', close: '18:00', isOpen: true },
                friday: { open: '09:00', close: '18:00', isOpen: true },
                saturday: { open: '09:00', close: '14:00', isOpen: true },
                sunday: { open: '00:00', close: '00:00', isOpen: false }
            }
        });

        // Generate token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Clinic registered successfully',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                clinic: {
                    id: clinic._id,
                    clinicName: clinic.clinicName,
                    licenseNumber: clinic.licenseNumber,
                    isVerified: clinic.isVerified
                },
                token
            }
        });
    } catch (error) {
        console.error('Clinic registration error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during registration',
            error: error.message
        });
    }
});

// @route   POST /api/auth/login
// @desc    Login user or clinic
// @access  Public
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }

        // Find user and include password
        const user = await User.findOne({ email }).select('+password');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check password
        const isPasswordMatch = await user.comparePassword(password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        // Check if account is active
        if (!user.isActive) {
            return res.status(401).json({
                success: false,
                message: 'Your account has been deactivated'
            });
        }

        // Generate token
        const token = generateToken(user._id);

        // Get clinic data if user is a clinic
        let clinicData = null;
        if (user.role === 'CLINIC') {
            clinicData = await Clinic.findOne({ userId: user._id });
        }

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    phone: user.phone,
                    profileImage: user.profileImage
                },
                clinic: clinicData ? {
                    id: clinicData._id,
                    clinicName: clinicData.clinicName,
                    isVerified: clinicData.isVerified
                } : null,
                token
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login',
            error: error.message
        });
    }
});

// @route   POST /api/auth/admin/login
// @desc    Admin login (env-based, no DB)
// @access  Public
router.post('/admin/login', adminAuth, (req, res) => {
    try {
        // Generate admin token
        const token = generateToken('admin');

        res.status(200).json({
            success: true,
            message: 'Admin login successful',
            data: {
                user: req.user,
                token
            }
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during admin login',
            error: error.message
        });
    }
});

export default router;
