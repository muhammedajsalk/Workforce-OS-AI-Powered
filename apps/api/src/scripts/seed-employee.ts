import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../modules/auth/user.model.js';

const EMPLOYEE_EMAIL = process.env.SEED_EMPLOYEE_EMAIL || 'employee@workforceos.local';
const EMPLOYEE_PASSWORD = process.env.SEED_EMPLOYEE_PASSWORD || 'Employee@123456';

async function seedEmployee(): Promise<void> {
  try {
    await connectDatabase();

    const passwordHash = await bcrypt.hash(EMPLOYEE_PASSWORD, 10);

    await User.findOneAndUpdate(
      { email: EMPLOYEE_EMAIL.toLowerCase() },
      {
        email: EMPLOYEE_EMAIL.toLowerCase(),
        passwordHash,
        role: 'employee',
        isActive: true,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    console.log(`Employee user ready: ${EMPLOYEE_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedEmployee();
