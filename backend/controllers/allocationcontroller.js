const Resource = require("../models/resource");
const AllocationRequest = require("../models/allocationrequest");
const Allocation = require("../models/allocation");
const createAllocationRequest = async (req, res) => {
    try {
        const { resourceId, purpose } = req.body;
        if (!resourceId || !purpose || !purpose.trim()) {
            return res.status(400).json({
                message: "Resource ID and purpose are required"
            });
        }
        const resource = await Resource.findById(resourceId);
        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }
        if (resource.availabilityStatus !== "AVAILABLE") {
            return res.status(400).json({
                message: "Resource is currently unavailable"
            });
        }
        const existingRequest = await AllocationRequest.findOne({
            userId: req.user._id,
            resourceId,
            requestStatus: "PENDING"
        });
        if (existingRequest) {
            return res.status(400).json({
                message: "You already have a pending request for this resource"
            });
        }
        const allocationRequest = await AllocationRequest.create({
            userId: req.user._id,
            resourceId,
            purpose: purpose.trim(),
            requestStatus: "PENDING",
            history: [{
                action: "REQUESTED",
                previousStatus: null,
                newStatus: "PENDING",
                performedBy: req.user._id,
                remarks: "Allocation request submitted"
            }]
        });
        return res.status(201).json({
            message: "Allocation request submitted successfully",
            allocationRequest
        });
    } catch (error) {
        console.error("Create allocation request error:", error);
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }
        return res.status(500).json({
            message: "Server error while creating allocation request"
        });
    }
};
const getMyAllocationRequests = async (req, res) => {
    try {
        const requests = await AllocationRequest.find({
            userId: req.user._id
        })
            .populate("resourceId", "resourceName category availabilityStatus")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            message: "Your allocation requests retrieved successfully",
            count: requests.length,
            requests
        });
    } catch (error) {
        console.error("Get my allocation requests error:", error);
        return res.status(500).json({
            message: "Server error while retrieving your allocation requests"
        });
    }
};
const getAllAllocationRequests = async (req, res) => {
    try {
        const requests = await AllocationRequest.find()
            .populate("userId", "name email")
            .populate("resourceId", "resourceName category availabilityStatus")
            .populate("reviewedBy", "name email")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            message: "All allocation requests retrieved successfully",
            count: requests.length,
            requests
        });
    } catch (error) {
        console.error("Get all allocation requests error:", error);
        return res.status(500).json({
            message: "Server error while retrieving allocation requests"
        });
    }
};
const approveAllocationRequest = async (req, res) => {
    let resourceClaimed = false;
    let allocation = null;
    let resourceId = null;
    try {
        const remarks = req.body?.remarks?.trim() || "";
        const request = await AllocationRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({
                message: "Allocation request not found"
            });
        }
        if (request.requestStatus !== "PENDING") {
            return res.status(400).json({
                message: "Only pending requests can be approved"
            });
        }
        resourceId = request.resourceId;
        const resource = await Resource.findOneAndUpdate(
            {
                _id: resourceId,
                availabilityStatus: "AVAILABLE"
            },
            {
                $set: {
                    availabilityStatus: "ALLOCATED"
                }
            },
            {
                returnDocument: "after"
            }
        );
        if (!resource) {
            const existingResource = await Resource.findById(resourceId);
            if (!existingResource) {
                return res.status(404).json({
                    message: "Requested resource not found"
                });
            }
            return res.status(409).json({
                message: "Resource is already allocated or unavailable"
            });
        }
        resourceClaimed = true;
        allocation = await Allocation.create({
            resourceId: resourceId,
            userId: request.userId,
            requestId: request._id,
            allocationStatus: "ACTIVE"
        });
        const updatedRequest = await AllocationRequest.findOneAndUpdate(
            {
                _id: request._id,
                requestStatus: "PENDING"
            },
            {
                $set: {
                    requestStatus: "APPROVED",
                    reviewedBy: req.user._id,
                    reviewedAt: new Date(),
                    allocationId: allocation._id,
                    review: {
                        reviewedBy: req.user._id,
                        decision: "APPROVED",
                        remarks,
                        reviewedAt: new Date()
                    }
                },
                $push: {
                    history: {
                        action: "APPROVED",
                        previousStatus: "PENDING",
                        newStatus: "APPROVED",
                        performedBy: req.user._id,
                        remarks: remarks || "Request approved"
                    }
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );
        if (!updatedRequest) {
            await Allocation.findByIdAndDelete(allocation._id);
            allocation = null;
            await Resource.findByIdAndUpdate(resourceId, {
                $set: {
                    availabilityStatus: "AVAILABLE"
                }
            });
            resourceClaimed = false;
            return res.status(409).json({
                message: "This request has already been reviewed"
            });
        }
        return res.status(200).json({
            message: "Allocation request approved successfully",
            allocationRequest: updatedRequest,
            allocation
        });
    } catch (error) {
        console.error("Approve allocation request error:", error);
        if (allocation) {
            await Allocation.findByIdAndDelete(allocation._id);
        }
        if (resourceClaimed && resourceId) {
            await Resource.findByIdAndUpdate(resourceId, {
                $set: {
                    availabilityStatus: "AVAILABLE"
                }
            });
        }
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid allocation request ID"
            });
        }
        return res.status(500).json({
            message: "Server error while approving allocation request"
        });
    }
};
const rejectAllocationRequest = async (req, res) => {
    try {
        const { rejectionReason } = req.body;
        if (!rejectionReason || !rejectionReason.trim()) {
            return res.status(400).json({
                message: "Rejection reason is required"
            });
        }
        const updatedRequest = await AllocationRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                requestStatus: "PENDING"
            },
            {
                $set: {
                    requestStatus: "REJECTED",
                    reviewedBy: req.user._id,
                    reviewedAt: new Date(),
                    rejectionReason: rejectionReason.trim(),
                    review: {
                        reviewedBy: req.user._id,
                        decision: "REJECTED",
                        remarks: rejectionReason.trim(),
                        reviewedAt: new Date()
                    }
                },
                $push: {
                    history: {
                        action: "REJECTED",
                        previousStatus: "PENDING",
                        newStatus: "REJECTED",
                        performedBy: req.user._id,
                        remarks: rejectionReason.trim()
                    }
                }
            },
            {
                new: true,
                runValidators: true
            }
        );
        if (!updatedRequest) {
            const existingRequest = await AllocationRequest.findById(req.params.id);
            if (!existingRequest) {
                return res.status(404).json({
                    message: "Allocation request not found"
                });
            }
            return res.status(400).json({
                message: "Only pending requests can be rejected"
            });
        }
        return res.status(200).json({
            message: "Allocation request rejected successfully",
            allocationRequest: updatedRequest
        });
    } catch (error) {
        console.error("Reject allocation request error:", error);
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid allocation request ID"
            });
        }
        return res.status(500).json({
            message: "Server error while rejecting allocation request"
        });
    }
};
const getMyAllocations = async (req, res) => {
    try {
        const allocations = await Allocation.find({
            userId: req.user._id,
            allocationStatus: "ACTIVE"
        })
            .populate("resourceId", "resourceName description category availabilityStatus")
            .populate("requestId", "purpose requestStatus requestedAt")
            .sort({ allocatedAt: -1 });
        return res.status(200).json({
            message: "Your active allocations retrieved successfully",
            count: allocations.length,
            allocations
        });
    } catch (error) {
        console.error("Get my allocations error:", error);
        return res.status(500).json({
            message: "Server error while retrieving your allocations"
        });
    }
};
const getCurrentAllocations = async (req, res) => {
    try {
        const allocations = await Allocation.find({
            allocationStatus: "ACTIVE"
        })
            .populate("userId", "name email")
            .populate("resourceId", "resourceName description category availabilityStatus")
            .populate("requestId", "purpose requestStatus requestedAt")
            .sort({ allocatedAt: -1 });
        return res.status(200).json({
            message: "Current active allocations retrieved successfully",
            count: allocations.length,
            allocations
        });
    } catch (error) {
        console.error("Get current allocations error:", error);
        return res.status(500).json({
            message: "Server error while retrieving current allocations"
        });
    }
};
module.exports = {
    createAllocationRequest,
    getMyAllocationRequests,
    getAllAllocationRequests,
    approveAllocationRequest,
    rejectAllocationRequest,
    getMyAllocations,
    getCurrentAllocations
};