const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("role");
    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Forbidden. Admin access required." });
    }
    return next();
  } catch (error) {
    return next(error);
  }
};

module.exports = adminMiddleware;
