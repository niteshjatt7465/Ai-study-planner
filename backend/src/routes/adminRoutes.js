const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getUsers,
  deleteUser,
  getFeedback,
  getNotifications,
  markNotificationRead,
  getLoginActivity,
} = require("../controllers/adminController");

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);
router.get("/feedback", getFeedback);
router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", markNotificationRead);
router.get("/login-activity", getLoginActivity);

module.exports = router;
