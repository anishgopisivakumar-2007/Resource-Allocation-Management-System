const express = require("express");
const router = express.Router();
const {
    createResource,
    getAllResources,
    updateResource,
    deleteResource
} = require("../controllers/resourcecontroller");
const {
    protect,
    authorizeAdmin
} = require("../middleware/authmiddleware");
router.post("/", protect, authorizeAdmin, createResource);
router.get("/", protect, getAllResources);
router.put("/:id", protect, authorizeAdmin, updateResource);
router.delete("/:id", protect, authorizeAdmin, deleteResource);
module.exports = router;