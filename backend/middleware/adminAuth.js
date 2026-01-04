/**
 * Admin Authorization Middleware
 * Checks if user has admin role
 */

const checkAdmin = (req, res, next) => {
  try {
    // req.user JWT'den geliyor (auth middleware'den sonra)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // Role kontrolü
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message:
          "Admin access required. You do not have permission to perform this action.",
      });
    }

    next();
  } catch (error) {
    console.error("Admin check error:", error);
    res.status(500).json({
      success: false,
      message: "Authorization check failed",
    });
  }
};

module.exports = { checkAdmin };
