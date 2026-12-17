const mongoose = require('mongoose');

const connectDB = async (uri) => {
  const connectionUri = uri || process.env.MONGODB_URI;
  const conn = await mongoose.connect(connectionUri);
  console.log(`MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
