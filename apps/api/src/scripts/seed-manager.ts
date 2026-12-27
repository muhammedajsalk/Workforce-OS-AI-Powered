import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';

const MANAGER_EMAIL = process.env.SEED_MANAGER_EMAIL || 'manager@workforceos.local';
const MANAGER_PASSWORD = process.env.SEED_MANAGER_PASSWORD || 'DeptManager@123456';

async function seedManager(): Promise<void> {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash(MANAGER_PASSWORD, 10);

    await prisma.user.upsert({
      where: { email: MANAGER_EMAIL.toLowerCase() },
      update: { passwordHash, role: 'department_manager', isActive: true },
      create: {
        email: MANAGER_EMAIL.toLowerCase(),
        passwordHash,
        role: 'department_manager',
        isActive: true,
      },
    });

    console.log(`Department Manager user ready: ${MANAGER_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedManager();
