const jwt = require("jsonwebtoken");
const User = require("../models/user");
const RevokedToken = require("../models/revokedtoken");
const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({
                message: "Not authorized. Authentication cookie missing."
            });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const revokedToken = await RevokedToken.findOne({ token });
        if (revokedToken) {
            return res.status(401).json({
                message: "Token has been revoked. Please log in again."
            });
        }
        const user = await User.findById(decoded.id).select("-passwordHash");
        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "User not found or account inactive."
            });
        }
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};
const authorizeAdmin = (req, res, next) => {
    if (req.user && req.user.role === "ADMIN") {
        return next();
    }
    return res.status(403).json({
        message: "Access denied. Admin privileges required."
    });
};
const authorizeUser = (req, res, next) => {
    if (req.user && req.user.role === "USER") {
        return next();
    }
    return res.status(403).json({
        message: "Access denied. User privileges required."
    });
};
module.exports = {
    protect,
    authorizeAdmin,
    authorizeUser
};