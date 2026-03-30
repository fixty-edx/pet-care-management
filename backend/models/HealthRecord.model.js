import mongoose from 'mongoose';

const healthRecordSchema = new mongoose.Schema({
    pet: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Pet',
        required: true
    },
    recordType: {
        type: String,
        enum: ['Checkup', 'Illness', 'Injury', 'Surgery', 'Lab Test', 'Other'],
        required: true
    },
    date: {
        type: Date,
        required: true,
        default: Date.now
    },
    clinic: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Clinic'
    },
    veterinarian: {
        type: String
    },
    symptoms: [{
        type: String
    }],
    diagnosis: {
        type: String
    },
    treatment: {
        type: String
    },
    medications: [{
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
        startDate: Date,
        endDate: Date
    }],
    labResults: [{
        testName: String,
        result: String,
        normalRange: String,
        date: Date
    }],
    vitals: {
        temperature: { value: Number, unit: String },
        heartRate: Number,
        respiratoryRate: Number,
        bloodPressure: String,
        weight: { value: Number, unit: String }
    },
    notes: {
        type: String
    },
    attachments: [{
        fileName: String,
        fileUrl: String,
        fileType: String
    }],
    followUpDate: {
        type: Date
    },
    cost: {
        type: Number
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

const HealthRecord = mongoose.model('HealthRecord', healthRecordSchema);

export default HealthRecord;
