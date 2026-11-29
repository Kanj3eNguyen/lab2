const path = require("node:path");
const mongoose = require("mongoose");

require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

function dbConnect() {
  const uri = process.env.DB_URL || "mongodb://127.0.0.1:27017";
  return mongoose.connect(uri, {
    dbName: "photo_sharing_lab2",
    serverSelectionTimeoutMS: 10000,
  });
}

module.exports = dbConnect;
