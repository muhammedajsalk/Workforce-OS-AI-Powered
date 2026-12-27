import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';

const EMPLOYEE_EMAIL = process.env.SEED_EMPLOYEE_EMAIL || 'employee@workforceos.local';
const EMPLOYEE_PASSWORD = process.env.SEED_EMPLOYEE_PASSWORD || 'Employee@123456';

async function seedEmployee(): Promise<void> {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash(EMPLOYEE_PASSWORD, 10);

    await prisma.user.upsert({
      where: { email: EMPLOYEE_EMAIL.toLowerCase() },
      update: { passwordHash, role: 'employee', isActive: true },
      create: { email: EMPLOYEE_EMAIL.toLowerCase(), passwordHash, role: 'employee', isActive: true },
    });

    console.log(`Employee user ready: ${EMPLOYEE_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedEmployee();
