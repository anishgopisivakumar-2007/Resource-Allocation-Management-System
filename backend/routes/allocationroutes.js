const express = require("express");
const router = express.Router();
const {
    createAllocationRequest,
    getMyAllocationRequests,
    getAllAllocationRequests,
    approveAllocationRequest,
    rejectAllocationRequest,
    getMyAllocations,
    getCurrentAllocations
} = require("../controllers/allocationcontroller");
const {
    protect,
    authorizeAdmin,
    authorizeUser
} = require("../middleware/authmiddleware");
router.post("/request", protect, authorizeUser, createAllocationRequest);
router.get("/my-requests", protect, authorizeUser, getMyAllocationRequests);
router.get("/requests", protect, authorizeAdmin, getAllAllocationRequests);
router.patch("/requests/:id/approve", protect, authorizeAdmin, approveAllocationRequest);
router.patch("/requests/:id/reject", protect, authorizeAdmin, rejectAllocationRequest);
router.get("/my-allocations", protect, authorizeUser, getMyAllocations);
router.get("/current", protect, authorizeAdmin, getCurrentAllocations);
module.exports = router;