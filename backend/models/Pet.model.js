import mongoose from 'mongoose';

const petSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Pet name is required'],
        trim: true
    },
    species: {
        type: String,
        required: [true, 'Species is required'],
        enum: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Hamster', 'Fish', 'Reptile', 'Other']
    },
    breed: {
        type: String,
        trim: true
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Unknown'],
        required: true
    },
    dateOfBirth: {
        type: Date,
        required: true
    },
    age: {
        years: Number,
        months: Number
    },
    weight: {
        value: Number,
        unit: {
            type: String,
            enum: ['kg', 'lbs'],
            default: 'kg'
        }
    },
    color: {
        type: String,
        trim: true
    },
    microchipId: {
        type: String,
        unique: true,
        sparse: true
    },
    profileImage: {
        type: String,
        default: ''
    },
    medicalConditions: [{
        condition: String,
        diagnosedDate: Date,
        status: {
            type: String,
            enum: ['Active', 'Resolved', 'Chronic'],
            default: 'Active'
        }
    }],
    allergies: [{
        allergen: String,
        severity: {
            type: String,
            enum: ['Mild', 'Moderate', 'Severe']
        }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    notes: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
});

// Calculate age before saving
petSchema.pre('save', function (next) {
    if (this.dateOfBirth) {
        const today = new Date();
        const birthDate = new Date(this.dateOfBirth);
        let years = today.getFullYear() - birthDate.getFullYear();
        let months = today.getMonth() - birthDate.getMonth();

        if (months < 0) {
            years--;
            months += 12;
        }

        this.age = { years, months };
    }
    next();
});

const Pet = mongoose.model('Pet', petSchema);

export default Pet;
