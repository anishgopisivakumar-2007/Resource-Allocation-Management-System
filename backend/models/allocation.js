const mongoose = require("mongoose");
const allocationSchema = new mongoose.Schema(
    {
        resourceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Resource",
            required: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        requestId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "AllocationRequest",
            required: true
        },
        allocationStatus: {
            type: String,
            enum: ["ACTIVE", "RELEASED"],
            default: "ACTIVE"
        },
        allocatedAt: {
            type: Date,
            default: Date.now
        },
        releasedAt: {
            type: Date,
            default: null
        },
        releasedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        }
    },
    {
        timestamps: true,
        collection: "ALLOCATIONS"
    }
);
module.exports = mongoose.model("Allocation", allocationSchema);