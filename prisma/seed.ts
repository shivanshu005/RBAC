import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create Permissions
  const permissions = [
    { name: 'MANAGE_USERS', description: 'Create, update, delete users' },
    { name: 'MANAGE_ROLES', description: 'Manage roles and permissions' },
    { name: 'MANAGE_POLICIES', description: 'Manage access policies' },
    { name: 'VIEW_ALL_STUDENTS', description: 'View all student data' },
    { name: 'UPDATE_STUDENT', description: 'Update student records' },
    { name: 'DELETE_STUDENT', description: 'Delete student records' },
    { name: 'VIEW_ASSIGNED_STUDENTS', description: 'View students assigned to advisor' },
    { name: 'UPDATE_ACADEMIC_DATA', description: 'Update marks and attendance' },
    { name: 'VIEW_OWN_DATA', description: 'View own student data' },
  ];

  const createdPermissions = [];
  for (const p of permissions) {
    const perm = await prisma.permission.upsert({
      where: { name: p.name },
      update: {},
      create: p,
    });
    createdPermissions.push(perm);
  }

  // 2. Create Roles
  const roles = [
    { name: 'Tech Admin', description: 'Super Admin with full access' },
    { name: 'HOD', description: 'Head of Department' },
    { name: 'Class Advisor', description: 'Class Advisor' },
    { name: 'Student', description: 'Student' },
  ];

  const roleMap: Record<string, any> = {};
  for (const r of roles) {
    const role = await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
    roleMap[r.name] = role;
  }

  // 3. Assign Permissions to Roles
  const rolePermissions = {
    'Tech Admin': createdPermissions.map(p => p.id),
    'HOD': createdPermissions.filter(p => ['VIEW_ALL_STUDENTS', 'UPDATE_STUDENT'].includes(p.name)).map(p => p.id),
    'Class Advisor': createdPermissions.filter(p => ['VIEW_ASSIGNED_STUDENTS', 'UPDATE_ACADEMIC_DATA'].includes(p.name)).map(p => p.id),
    'Student': createdPermissions.filter(p => ['VIEW_OWN_DATA'].includes(p.name)).map(p => p.id),
  };

  for (const [roleName, permIds] of Object.entries(rolePermissions)) {
    const role = roleMap[roleName];
    for (const permId of permIds) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId: permId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId: permId,
        },
      });
    }
  }

  // 4. Create Tech Admin User
  const adminEmail = 'admin@university.edu';
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: 'System Administrator',
      roles: {
        create: {
          roleId: roleMap['Tech Admin'].id
        }
      }
    },
  });

  // 5. Create Sample Policies
  const policies = [
    {
      name: 'HOD cannot delete students',
      description: 'Explicitly deny student deletion for HOD role',
      effect: 'DENY',
      action: 'DELETE',
      resource: 'Student',
      condition: JSON.stringify({ role: 'HOD' }),
      roleId: roleMap['HOD'].id
    },
    {
      name: 'Students can only access their own data',
      description: 'Restrict student access to their own records',
      effect: 'ALLOW',
      action: 'READ',
      resource: 'Student',
      condition: JSON.stringify({ type: 'OWN_DATA_ONLY' }),
      roleId: roleMap['Student'].id
    },
    {
      name: 'Advisor can only access assigned class',
      description: 'Restrict advisor access to assigned students',
      effect: 'ALLOW',
      action: 'ALL',
      resource: 'Student',
      condition: JSON.stringify({ type: 'ASSIGNED_ONLY' }),
      roleId: roleMap['Class Advisor'].id
    },
  ];

  for (const p of policies) {
    await prisma.policy.create({ data: p });
  }

  console.log('Seeding completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
