import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';

const HR_EMAIL = process.env.SEED_HR_EMAIL || 'hr@workforceos.local';
const HR_PASSWORD = process.env.SEED_HR_PASSWORD || 'HrManager@123456';

async function seedHr(): Promise<void> {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash(HR_PASSWORD, 10);

    await prisma.user.upsert({
      where: { email: HR_EMAIL.toLowerCase() },
      update: { passwordHash, role: 'hr_manager', isActive: true },
      create: { email: HR_EMAIL.toLowerCase(), passwordHash, role: 'hr_manager', isActive: true },
    });

    console.log(`HR Manager user ready: ${HR_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedHr();
