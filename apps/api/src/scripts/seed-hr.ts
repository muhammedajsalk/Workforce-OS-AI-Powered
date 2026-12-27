import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/auth/user.model.js';

const HR_EMAIL = process.env.SEED_HR_EMAIL || 'hr@workforceos.local';
const HR_PASSWORD = process.env.SEED_HR_PASSWORD || 'HrManager@123456';

async function seedHr(): Promise<void> {
  try {
    await connectDatabase();

    const passwordHash = await bcrypt.hash(HR_PASSWORD, 10);

    await User.findOneAndUpdate(
      { email: HR_EMAIL.toLowerCase() },
      {
        email: HR_EMAIL.toLowerCase(),
        passwordHash,
        role: 'hr_manager',
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    console.log(`HR Manager user ready: ${HR_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedHr();
