import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase, prisma } from '../config/database.js';

interface SeedEmployeeSpec {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  departmentCode: string;
  departmentName: string;
  jobTitle: string;
}

const EMPLOYEES: SeedEmployeeSpec[] = [
  // HR (2: Senior & Junior)
  {
    employeeCode: 'EMP-HR-001',
    firstName: 'Anjali',
    lastName: 'Menon',
    email: 'anjali.menon@workforceos.local',
    departmentCode: 'HR',
    departmentName: 'Human Resources',
    jobTitle: 'Senior HR Specialist',
  },
  {
    employeeCode: 'EMP-HR-002',
    firstName: 'Athul',
    lastName: 'Krishnan',
    email: 'athul.krishnan@workforceos.local',
    departmentCode: 'HR',
    departmentName: 'Human Resources',
    jobTitle: 'Junior HR Coordinator',
  },

  // Engineering / IT (10: 1 Lead, 4 Seniors, 5 Juniors across stacks)
  {
    employeeCode: 'EMP-ENG-001',
    firstName: 'Arjun',
    lastName: 'Nair',
    email: 'arjun.nair@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Engineering Lead',
  },
  {
    employeeCode: 'EMP-ENG-002',
    firstName: 'Meera',
    lastName: 'Pillai',
    email: 'meera.pillai@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Senior Backend Engineer (Node.js)',
  },
  {
    employeeCode: 'EMP-ENG-003',
    firstName: 'Vishnu',
    lastName: 'Varma',
    email: 'vishnu.varma@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Senior Frontend Engineer (React/Next.js)',
  },
  {
    employeeCode: 'EMP-ENG-004',
    firstName: 'Sneha',
    lastName: 'Kurian',
    email: 'sneha.kurian@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Senior Full Stack Engineer (TypeScript)',
  },
  {
    employeeCode: 'EMP-ENG-005',
    firstName: 'Nikhil',
    lastName: 'Thomas',
    email: 'nikhil.thomas@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Senior DevOps Engineer (Cloud/Docker)',
  },
  {
    employeeCode: 'EMP-ENG-006',
    firstName: 'Devika',
    lastName: 'Raj',
    email: 'devika.raj@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Junior Backend Engineer (Python/FastAPI)',
  },
  {
    employeeCode: 'EMP-ENG-007',
    firstName: 'Gokul',
    lastName: 'Das',
    email: 'gokul.das@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Junior Frontend Engineer (React)',
  },
  {
    employeeCode: 'EMP-ENG-008',
    firstName: 'Aiswarya',
    lastName: 'Babu',
    email: 'aiswarya.babu@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Junior Full Stack Engineer (MERN)',
  },
  {
    employeeCode: 'EMP-ENG-009',
    firstName: 'Rahul',
    lastName: 'Unni',
    email: 'rahul.unni@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Junior QA Automation Engineer',
  },
  {
    employeeCode: 'EMP-ENG-010',
    firstName: 'Fathima',
    lastName: 'Beevi',
    email: 'fathima.beevi@workforceos.local',
    departmentCode: 'ENG',
    departmentName: 'Engineering / IT',
    jobTitle: 'Junior Mobile Developer (React Native)',
  },

  // Finance & Accounting (2: Senior & Junior)
  {
    employeeCode: 'EMP-FIN-001',
    firstName: 'Suresh',
    lastName: 'Nambiar',
    email: 'suresh.nambiar@workforceos.local',
    departmentCode: 'FIN',
    departmentName: 'Finance & Accounting',
    jobTitle: 'Senior Accountant',
  },
  {
    employeeCode: 'EMP-FIN-002',
    firstName: 'Lakshmi',
    lastName: 'Panicker',
    email: 'lakshmi.panicker@workforceos.local',
    departmentCode: 'FIN',
    departmentName: 'Finance & Accounting',
    jobTitle: 'Junior Financial Analyst',
  },

  // Sales (2: Senior & Junior)
  {
    employeeCode: 'EMP-SAL-001',
    firstName: 'Jithin',
    lastName: 'George',
    email: 'jithin.george@workforceos.local',
    departmentCode: 'SAL',
    departmentName: 'Sales',
    jobTitle: 'Senior Sales Executive',
  },
  {
    employeeCode: 'EMP-SAL-002',
    firstName: 'Nandana',
    lastName: 'Mohan',
    email: 'nandana.mohan@workforceos.local',
    departmentCode: 'SAL',
    departmentName: 'Sales',
    jobTitle: 'Junior Sales Representative',
  },

  // Marketing (3: Lead, Senior, Junior)
  {
    employeeCode: 'EMP-MKT-001',
    firstName: 'Karthik',
    lastName: 'Warrier',
    email: 'karthik.warrier@workforceos.local',
    departmentCode: 'MKT',
    departmentName: 'Marketing',
    jobTitle: 'Marketing Lead',
  },
  {
    employeeCode: 'EMP-MKT-002',
    firstName: 'Reshma',
    lastName: 'Soman',
    email: 'reshma.soman@workforceos.local',
    departmentCode: 'MKT',
    departmentName: 'Marketing',
    jobTitle: 'Senior Digital Marketer',
  },
  {
    employeeCode: 'EMP-MKT-003',
    firstName: 'Amal',
    lastName: 'Shaji',
    email: 'amal.shaji@workforceos.local',
    departmentCode: 'MKT',
    departmentName: 'Marketing',
    jobTitle: 'Junior Content Strategist',
  },

  // Operations (2: Senior & Junior)
  {
    employeeCode: 'EMP-OPS-001',
    firstName: 'Praveen',
    lastName: 'Chandran',
    email: 'praveen.chandran@workforceos.local',
    departmentCode: 'OPS',
    departmentName: 'Operations',
    jobTitle: 'Senior Operations Specialist',
  },
  {
    employeeCode: 'EMP-OPS-002',
    firstName: 'kavya',
    lastName: 'Suresh',
    email: 'kavya.suresh@workforceos.local',
    departmentCode: 'OPS',
    departmentName: 'Operations',
    jobTitle: 'Junior Operations Coordinator',
  },

  // Customer Support (2: Senior & Junior)
  {
    employeeCode: 'EMP-SUP-001',
    firstName: 'Roshni',
    lastName: 'Mathew',
    email: 'roshni.mathew@workforceos.local',
    departmentCode: 'SUP',
    departmentName: 'Customer Support',
    jobTitle: 'Senior Support Specialist',
  },
  {
    employeeCode: 'EMP-SUP-002',
    firstName: 'Midhun',
    lastName: 'Prakash',
    email: 'midhun.prakash@workforceos.local',
    departmentCode: 'SUP',
    departmentName: 'Customer Support',
    jobTitle: 'Junior Support Associate',
  },
];

async function seedKeralaEmployees(): Promise<void> {
  try {
    await connectDatabase();

    const deptIdByCode = new Map<string, string>();
    for (const emp of EMPLOYEES) {
      if (!deptIdByCode.has(emp.departmentCode)) {
        const dept = await prisma.department.upsert({
          where: { code: emp.departmentCode },
          update: {},
          create: {
            code: emp.departmentCode,
            name: emp.departmentName,
          },
        });
        deptIdByCode.set(emp.departmentCode, dept.id);
      }
    }

    const hireDate = new Date('2026-01-15T00:00:00.000Z');
    let createdCount = 0;

    for (const spec of EMPLOYEES) {
      const firstName = spec.firstName.charAt(0).toUpperCase() + spec.firstName.slice(1);
      const departmentId = deptIdByCode.get(spec.departmentCode) ?? null;
      const defaultPassword = `${firstName}${spec.lastName}@workforce`;
      const passwordHash = await bcrypt.hash(defaultPassword, 10);

      const user = await prisma.user.upsert({
        where: { email: spec.email.toLowerCase() },
        update: {
          departmentId,
          isActive: true,
        },
        create: {
          email: spec.email.toLowerCase(),
          passwordHash,
          role: 'employee',
          departmentId,
          isActive: true,
        },
      });

      await prisma.employee.upsert({
        where: { employeeCode: spec.employeeCode },
        update: {
          firstName,
          lastName: spec.lastName,
          email: spec.email.toLowerCase(),
          departmentId,
          jobTitle: spec.jobTitle,
          userId: user.id,
        },
        create: {
          employeeCode: spec.employeeCode,
          firstName,
          lastName: spec.lastName,
          email: spec.email.toLowerCase(),
          departmentId,
          jobTitle: spec.jobTitle,
          employmentType: 'full_time',
          status: 'active',
          hireDate,
          userId: user.id,
        },
      });

      createdCount += 1;
    }

    console.log(`Seeded ${createdCount} Kerala employee users across ${deptIdByCode.size} departments.`);
  } finally {
    await disconnectDatabase();
  }
}

void seedKeralaEmployees();
