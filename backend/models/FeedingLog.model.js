import mongoose from 'mongoose';

const feedingLogSchema = new mongoose.Schema({
    pet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
        required: true
    },
    diet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Diet'
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    mealTime: {
        type: String,
        enum: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
        required: true
    },
    foodItems: [{
        name: String,
        quantity: String,
        calories: Number
    }],
    totalCalories: {
        type: Number
    },
    waterIntake: {
        amount: Number,
        unit: {
            type: String,
            enum: ['ml', 'oz'],
            default: 'ml'
        }
    },
    appetite: {
        type: String,
        enum: ['Poor', 'Normal', 'Good', 'Excellent'],
        default: 'Normal'
    },
    notes: {
        type: String
    },
    loggedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const FeedingLog = mongoose.model('FeedingLog', feedingLogSchema);

export default FeedingLog;
