import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { hasRole } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/', hasRole(['Tech Admin']), async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        roles: {
          include: {
            role: true
          }
        }
      }
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch users', error });
  }
});

router.get('/me', async (req: AuthRequest, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.id },
      include: {
        roles: {
          include: {
            role: true
          }
        }
      }
    });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user profile', error });
  }
});

router.post('/', hasRole(['Tech Admin']), async (req: AuthRequest, res) => {
  const { name, email, password, department, roles } = req.body;
  const bcrypt = require('bcryptjs');
  
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        department,
        roles: {
          create: roles.map((roleName: string) => ({
            role: {
              connect: { name: roleName }
            }
          }))
        }
      },
      include: {
        roles: {
          include: {
            role: true
          }
        }
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE',
        resource: 'User',
        details: `Created user ${user.email}`
      }
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create user', error });
  }
});

router.post('/:id/roles', hasRole(['Tech Admin']), async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { roles } = req.body; // Array of role names

  try {
    // Remove existing roles
    await prisma.userRole.deleteMany({ where: { userId: id } });

    // Add new roles
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        roles: {
          create: roles.map((roleName: string) => ({
            role: {
              connect: { name: roleName }
            }
          }))
        }
      },
      include: {
        roles: {
          include: {
            role: true
          }
        }
      }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'UPDATE_ROLES',
        resource: 'User',
        details: `Updated roles for user ${updatedUser.email}`
      }
    });

    res.json(updatedUser);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update user roles', error });
  }
});

export default router;
