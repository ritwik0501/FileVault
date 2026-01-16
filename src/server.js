const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const app = require("./app");
const connectDB = require("./core/database/mongo");

const PORT = process.env.PORT || 5000;
connectDB();
// ✅ Start cleanup job
require("./jobs/cleanupExpiredFiles");
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
