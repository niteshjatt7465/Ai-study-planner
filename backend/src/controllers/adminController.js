const User = require("../models/User");
const Feedback = require("../models/Feedback");
const AdminNotification = require("../models/AdminNotification");
const LoginActivity = require("../models/LoginActivity");
const StudyPlan = require("../models/StudyPlan");

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("name email role createdAt lastLoginAt").sort({ createdAt: -1 });
    return res.status(200).json({ users });
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own admin account." });
    }

    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    await Promise.all([
      StudyPlan.deleteMany({ userId: id }),
      Feedback.deleteMany({ userId: id }),
      LoginActivity.deleteMany({ userId: id }),
      AdminNotification.deleteMany({ userId: id }),
    ]);

    return res.status(200).json({ message: "User and related data deleted successfully." });
  } catch (error) {
    return next(error);
  }
};

const getFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(200);
    return res.status(200).json({ feedback });
  } catch (error) {
    return next(error);
  }
};

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await AdminNotification.find()
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .limit(200);

    const unreadCount = notifications.filter((item) => !item.isRead).length;
    return res.status(200).json({ notifications, unreadCount });
  } catch (error) {
    return next(error);
  }
};

const markNotificationRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const notification = await AdminNotification.findByIdAndUpdate(
      id,
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found." });
    }

    return res.status(200).json({ message: "Notification marked as read.", notification });
  } catch (error) {
    return next(error);
  }
};

const getLoginActivity = async (req, res, next) => {
  try {
    const activity = await LoginActivity.find()
      .populate("userId", "name email")
      .sort({ loggedInAt: -1 })
      .limit(300);
    return res.status(200).json({ activity });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getUsers,
  deleteUser,
  getFeedback,
  getNotifications,
  markNotificationRead,
  getLoginActivity,
};
