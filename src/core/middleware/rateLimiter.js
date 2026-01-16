const rateLimit = require("express-rate-limit");

const downloadRateLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 20, // max 20 requests per IP per window
  message: {
    message: "Too many download attempts. Please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = { downloadRateLimiter };
