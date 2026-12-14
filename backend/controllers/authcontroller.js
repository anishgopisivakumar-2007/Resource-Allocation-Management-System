const RevokedToken = require("../models/revokedtoken");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
};
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });
        if (existingUser) {
            return res.status(409).json({
                message: "User already exists with this email"
            });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email: email.toLowerCase().trim(),
            passwordHash: hashedPassword
        });
        return res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Registration error:", error);
        return res.status(500).json({
            message: "Server error during registration"
        });
    }
};
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });
        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        if (!user.isActive) {
            return res.status(403).json({
                message: "Your account is inactive"
            });
        }
        const isMatch = await bcrypt.compare(
            password,
            user.passwordHash
        );
        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }
        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );
        user.lastLoginAt = new Date();
        await user.save();
        res.cookie("token", token, cookieOptions);
        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            message: "Server error during login"
        });
    }
};
const logoutUser = async (req, res) => {
    try {
        const token = req.cookies?.token;
        if (!token) {
            return res.status(401).json({
                message: "Token missing"
            });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        await RevokedToken.create({
            token,
            userId: req.user._id,
            expiresAt: new Date(decoded.exp * 1000)
        });
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            path: "/"
        });
        return res.status(200).json({
            message: "Logout successful"
        });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({
            message: "Server error during logout"
        });
    }
};
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select("name email role isActive");

        if (!user || !user.isActive) {
            return res.status(401).json({
                message: "User not found or account inactive"
            });
        }
        return res.status(200).json({
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error("Get current user error:", error);
        return res.status(500).json({
            message: "Server error while fetching user"
        });
    }
};
module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
};