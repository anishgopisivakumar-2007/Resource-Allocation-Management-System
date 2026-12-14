const express = require("express");
const router = express.Router();
const {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
} = require("../controllers/authcontroller");
const { protect } = require("../middleware/authmiddleware");
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", protect, getCurrentUser);
router.post("/logout", protect, logoutUser);
module.exports = router;