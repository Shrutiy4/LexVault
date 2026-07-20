import mongoose from 'mongoose';

// Establishes the MongoDB connection using the URI from .env.
// Called once from server.js (and from seeder.js for the standalone seed script)
// before the Express app starts listening.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
