const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async function (req, res, next) {
  try {
    let token = req.headers.authorization;

    // No token
    if (!token) {
      return res.status(401).json({ error: "No token, authorization denied" });
    }

    // Format: Bearer <token>
    if (token.startsWith("Bearer ")) {
      token = token.split(" ")[1];
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Support ALL possible formats your system used earlier
    const userId =
      decoded.user?.id || decoded.id || decoded._id;

    if (!userId) {
      return res.status(401).json({ error: "Invalid token format" });
    }

    // Fetch user
    const user = await User.findById(userId).lean();
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    // Attach user to request
    req.user = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      department: user.department,
    };

    next();
  } catch (err) {
    console.error("AUTH ERROR:", err);
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};
