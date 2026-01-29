import express from "express";
import {
  registerUser,
  verifyOtp,
  loginUser,
  logoutUser,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-otp", verifyOtp);
router.post("/login", loginUser);
router.post("/logout", protect, logoutUser);

// router.get("/me", protect, (req, res) => {
//   res.json({ success: true, user: req.user });
// });

export default router;
