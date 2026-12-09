const mongoose = require("mongoose");
const auditLogSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        action: {
            type: String,
            required: true
        },
        entityType: {
            type: String,
            required: true
        },
        entityId: {
            type: mongoose.Schema.Types.ObjectId,
            default: null
        },
        details: {
            type: String,
            default: ""
        },
        ipAddress: {
            type: String,
            default: ""
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    },
    {
        collection: "AUDIT_LOGS"
    }
);
module.exports = mongoose.model("AuditLog", auditLogSchema);