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
module.exports = { createResource };