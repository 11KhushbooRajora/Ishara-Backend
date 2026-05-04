const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");
require("dotenv").config();

const initializeDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB);
    console.log("✅ Connected to Database Successfully");
  } catch (error) {
    console.error("❌ Error connecting to Database:", error.message);
    throw error;
  }
};

module.exports = { initializeDatabase };