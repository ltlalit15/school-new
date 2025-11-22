const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const connectdb = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('💚 Database connected successfully');
  } catch (error) {
    console.log("❌ Database connection failed:", error.message);
  }
};

module.exports = connectdb;
