import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/auth/user.model.js';

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@workforceos.local';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

async function seedAdmin(): Promise<void> {
  try {
    await connectDatabase();

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    await User.findOneAndUpdate(
      { email: ADMIN_EMAIL.toLowerCase() },
      {
        email: ADMIN_EMAIL.toLowerCase(),
        passwordHash,
        role: 'admin',
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    console.log(`Admin user ready: ${ADMIN_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedAdmin();
