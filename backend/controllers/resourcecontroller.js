const Resource = require("../models/resource");
const createResource = async (req, res) => {
    try {
        const { resourceName, description, category } = req.body;
        if (!resourceName || !category) {
            return res.status(400).json({
                message: "Resource name and category are required"
            });
        }
        const resource = await Resource.create({
            resourceName,
            description,
            category,
            createdBy: req.user._id
        });
        return res.status(201).json({
            message: "Resource created successfully",
            resource
        });
    } catch (error) {
        console.error("Create resource error:", error);
        return res.status(500).json({
            message: "Server error while creating resource"
        });
    }
};
const getAllResources = async (req, res) => {
    try {
        const { availabilityStatus } = req.query;
        const filter = {};
        if (availabilityStatus) {
            const allowedStatuses = ["AVAILABLE", "ALLOCATED"];
            if (!allowedStatuses.includes(availabilityStatus)) {
                return res.status(400).json({
                    message: "Invalid availability status. Use AVAILABLE or ALLOCATED."
                });
            }
            filter.availabilityStatus = availabilityStatus;
        }
        const resources = await Resource.find(filter)
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });
        return res.status(200).json({
            message: "Resources retrieved successfully",
            count: resources.length,
            resources
        });
    } catch (error) {
        console.error("Get resources error:", error);
        return res.status(500).json({
            message: "Server error while retrieving resources"
        });
    }
};
const updateResource = async (req, res) => {
    try {
        const { resourceName, description, category } = req.body;
        if (
            resourceName === undefined &&
            description === undefined &&
            category === undefined
        ) {
            return res.status(400).json({
                message: "Please provide at least one field to update"
            });
        }
        const updateData = {};
        if (resourceName !== undefined) {
            if (!resourceName.trim()) {
                return res.status(400).json({
                    message: "Resource name cannot be empty"
                });
            }
            updateData.resourceName = resourceName;
        }
        if (description !== undefined) {
            updateData.description = description;
        }
        if (category !== undefined) {
            if (!category.trim()) {
                return res.status(400).json({
                    message: "Category cannot be empty"
                });
            }
            updateData.category = category;
        }
        const resource = await Resource.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );
        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }
        return res.status(200).json({
            message: "Resource updated successfully",
            resource
        });
    } catch (error) {
        console.error("Update resource error:", error);
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }
        return res.status(500).json({
            message: "Server error while updating resource"
        });
    }
};
const deleteResource = async (req, res) => {
    try {
        const resource = await Resource.findById(req.params.id);
        if (!resource) {
            return res.status(404).json({
                message: "Resource not found"
            });
        }
        if (resource.availabilityStatus === "ALLOCATED") {
            return res.status(400).json({
                message: "Cannot delete an allocated resource"
            });
        }
        await Resource.findByIdAndDelete(req.params.id);
        return res.status(200).json({
            message: "Resource deleted successfully"
        });
    } catch (error) {
        console.error("Delete resource error:", error);
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid resource ID"
            });
        }
        return res.status(500).json({
            message: "Server error while deleting resource"
        });
    }
};
module.exports = {
    createResource,
    getAllResources,
    updateResource,
    deleteResource
};