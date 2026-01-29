import User from "../models/User.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
/* =========================
   JWT + COOKIE HELPERS
========================= */

const generateToken = (res, userId, userEmail) => {
    const token = jwt.sign(
        { id: userId, email: userEmail },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );

    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 24 * 60 * 60 * 1000,
    });
};

/* =========================
   EMAIL CONFIG
========================= */

// const transporter = nodemailer.createTransport({
//     service: "gmail",
//     auth: {
//         user: process.env.EMAIL_USER,
//         pass: process.env.EMAIL_PASS,
//     },
// });

/* =========================
   REGISTER USER
========================= */
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, phoneNumber } = req.body;

        if (!name || !email || !password || !phoneNumber || password.length < 8) {
            return res.json({ success: false, message: "Invalid input" });
        }

        const exists = await User.findOne({ email });
        if (exists) {
            return res.json({ success: false, message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            phoneNumber,
            otp,
            otpExpires: Date.now() + 10 * 60 * 1000,
            isVerified: false,
        });

        // transporter.sendMail({
        //     from: `"Your App" <${process.env.EMAIL_USER}>`,
        //     to: email,
        //     subject: "Verify your email",
        //     html: `<h2>Your OTP: ${otp}</h2>`,
        // });

        generateToken(res, user._id, user.email);

        res.json({
            success: true,
            message: "Registered. OTP sent to email.",
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

/* =========================
   VERIFY OTP
========================= */
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.json({ success: false, message: "User not found" });

        if (user.otp !== otp || user.otpExpires < Date.now()) {
            return res.json({ success: false, message: "Invalid or expired OTP" });
        }

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpires = undefined;
        await user.save();

        generateToken(res, user._id, user.email);

        res.json({ success: true, message: "Email verified" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

//   LOGIN USER

export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.json({ success: false, message: "Invalid input" });
        }

        const user = await User.findOne({ email });
        if (!user) return res.json({ success: false, message: "User not found" });

        if (!user.isVerified) {
            return res.json({ success: false, message: "Verify your email first" });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.json({ success: false, message: "Invalid credentials" });
        }

        generateToken(res, user._id, user.email);

        res.json({ success: true, message: "Logged in" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};


//    LOGOUT


export const logoutUser = (req, res) => {
    res.clearCookie("token");
    res.json({ success: true, message: "Logged out" });
};