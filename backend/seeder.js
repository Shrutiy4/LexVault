// Quick way to create a test user without going through the UI.
// Run: npm run seed
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import User from './models/User.js';

dotenv.config();
connectDB();

const run = async () => {
  const exists = await User.findOne({ email: 'demo@lexvault.com' });
  if (!exists) {
    await User.create({
      name: 'Demo Patient',
      email: 'demo@lexvault.com',
      password: '123456',
      role: 'patient',
    });
    console.log('Seeded demo@lexvault.com / 123456');
  } else {
    console.log('Demo user already exists');
  }
  process.exit();
};

run();
