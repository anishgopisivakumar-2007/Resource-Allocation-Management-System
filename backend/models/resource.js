const mongoose = require("mongoose");
const resourceSchema = new mongoose.Schema(
    {
        resourceName: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        availabilityStatus: {
            type: String,
            enum: ["AVAILABLE", "ALLOCATED"],
            default: "AVAILABLE"
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true,
        collection: "RESOURCES"
    }
);
module.exports = mongoose.model("Resource", resourceSchema);