import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || 'admin@workforceos.local';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

async function seedAdmin(): Promise<void> {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);

    await prisma.user.upsert({
      where: { email: ADMIN_EMAIL.toLowerCase() },
      update: { passwordHash, role: 'admin', isActive: true },
      create: { email: ADMIN_EMAIL.toLowerCase(), passwordHash, role: 'admin', isActive: true },
    });

    console.log(`Admin user ready: ${ADMIN_EMAIL}`);
  } finally {
    await disconnectDatabase();
  }
}

void seedAdmin();
