const mongoose = require("mongoose");
const requestHistorySchema = new mongoose.Schema(
    {
        action: {
            type: String,
            required: true
        },
        previousStatus: {
            type: String,
            default: null
        },
        newStatus: {
            type: String,
            default: null
        },
        performedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        remarks: {
            type: String,
            default: ""
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);
const requestReviewSchema = new mongoose.Schema(
    {
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        decision: {
            type: String,
            required: true
        },
        remarks: {
            type: String,
            default: ""
        },
        reviewedAt: {
            type: Date,
            default: Date.now
        }
    },
    { _id: false }
);
const allocationRequestSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resource",
            required: true
        },
        purpose: {
            type: String,
            required: true,
            trim: true
        },
        requestStatus: {
            type: String,
            enum: ["PENDING", "APPROVED", "REJECTED"],
            default: "PENDING"
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        rejectionReason: {
            type: String,
            default: ""
        },
        allocationId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Allocation",
            default: null
        },
        requestedAt: {
            type: Date,
            default: Date.now
        },
        reviewedAt: {
            type: Date,
            default: null
        },
        history: {
            type: [requestHistorySchema],
            default: []
        },
        review: {
            type: requestReviewSchema,
            default: null
        }
    },
    {
        timestamps: true,
        collection: "ALLOCATION_REQUESTS"
    }
);
module.exports = mongoose.model(
    "AllocationRequest",
    allocationRequestSchema
);