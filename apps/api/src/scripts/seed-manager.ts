import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/auth/user.model.js';

const MANAGER_EMAIL = process.env.SEED_MANAGER_EMAIL || 'manager@workforceos.local';
const MANAGER_PASSWORD = process.env.SEED_MANAGER_PASSWORD || 'DeptManager@123456';

async function seedManager(): Promise<void> {
  try {
    await connectDatabase();

    const passwordHash = await bcrypt.hash(MANAGER_PASSWORD, 10);

    await User.findOneAndUpdate(
      { email: MANAGER_EMAIL.toLowerCase() },
      {
        email: MANAGER_EMAIL.toLowerCase(),
        passwordHash,
        role: 'department_manager',
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    console.log(`Department Manager user ready: ${MANAGER_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedManager();
