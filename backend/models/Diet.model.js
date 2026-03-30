import mongoose from 'mongoose';

const dietSchema = new mongoose.Schema({
    pet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
        required: true
    },
    planName: {
        type: String,
        required: true
    },
    planType: {
        type: String,
        enum: ['AI Generated', 'Custom', 'Veterinary Prescribed'],
        default: 'Custom'
    },
    startDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    endDate: {
        type: Date
    },
    dailyCalories: {
        type: Number
    },
    meals: [{
        mealTime: {
            type: String,
            enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
            required: true
        },
        time: String,
        foodItems: [{
            name: String,
            quantity: String,
            calories: Number,
            protein: Number,
            fat: Number,
            carbs: Number
        }],
        instructions: String
    }],
    supplements: [{
        name: String,
        dosage: String,
        frequency: String,
        purpose: String
    }],
    restrictions: [{
        type: String
    }],
    goals: [{
        type: String,
        enum: ['Weight Loss', 'Weight Gain', 'Maintenance', 'Muscle Building', 'Health Improvement']
    }],
    aiRecommendations: {
        type: String
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    notes: {
        type: String
    }
}, {
    timestamps: true
});

const Diet = mongoose.model('Diet', dietSchema);

export default Diet;
