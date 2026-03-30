import mongoose from 'mongoose';

const vaccinationSchema = new mongoose.Schema({
    pet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
        required: true
    },
    vaccineName: {
        type: String,
        required: [true, 'Vaccine name is required']
    },
    vaccineType: {
        type: String,
        enum: ['Core', 'Non-Core', 'Optional'],
        default: 'Core'
    },
    administeredDate: {
        type: Date,
        required: true
    },
    nextDueDate: {
        type: Date,
        required: true
    },
    clinic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Clinic'
    },
    veterinarian: {
        type: String
    },
    batchNumber: {
        type: String
    },
    manufacturer: {
        type: String
    },
    expiryDate: {
        type: Date
    },
    administeredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    sideEffects: [{
        effect: String,
        severity: {
            type: String,
            enum: ['Mild', 'Moderate', 'Severe']
        },
        reportedDate: Date
    }],
    notes: {
        type: String
    },
    certificate: {
        type: String // URL to certificate
    },
    reminderSent: {
        type: Boolean,
        default: false
    },
    status: {
        type: String,
        enum: ['Completed', 'Scheduled', 'Overdue'],
        default: 'Completed'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

const Vaccination = mongoose.model('Vaccination', vaccinationSchema);

export default Vaccination;
