// backend/models/Team.js
const mongoose = require('mongoose');

const TeamSchema = new mongoose.Schema({
    siteName: {
        type: String,
        required: true,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    // NEW FIELD: Audit type (TVS or TATA)
    auditType: {
        type: String,
        enum: ['TVS', 'TATA'],
        required: true,
        default: 'TVS'
    },
    // Reference to the Team Leader (a User)
    teamLeader: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: false,
        default: null,
    },
    // Array of references to Team Members (Users)
    members: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    // Array of references to Site Managers (Users)
    siteManagers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    status: { // e.g., 'active', 'completed', 'archived'
        type: String,
        enum: ['Active', 'Completed', 'Archived'],
        default: 'active'
    },
    auditStartDate: {
        type: Date,
        default: Date.now
    },
    auditEndDate: {
        type: Date,
        default: null
    },
    images: [{
        imageType: {
            type: String,
            enum: ['front', 'group', 'before', 'after'],
            required: true
        },
        category: {
            type: String,
            trim: true,
            default: ''
        },
        imageUrl: {
            type: String,
            required: true
        },
        publicId: String,
        description: {
            type: String,
            trim: true,
            default: ''
        },
        remarks: {
            type: String,
            trim: true,
            default: ''
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],
    completionLetter: {
        fileUrl: String,
        publicId: String,
        originalName: String,
        remarks: {
            type: String,
            trim: true,
            default: ''
        },
        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        uploadedAt: Date
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

module.exports = mongoose.model('Team', TeamSchema);
