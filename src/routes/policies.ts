import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { hasRole } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/', hasRole(['Tech Admin', 'HOD']), async (req, res) => {
  try {
    const policies = await prisma.policy.findMany({
      include: { role: true }
    });
    res.json(policies);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch policies', error });
  }
});

router.post('/', hasRole(['Tech Admin']), async (req: AuthRequest, res) => {
  const { name, description, roleId, action, resource, condition, effect } = req.body;
  try {
    const policy = await prisma.policy.create({
      data: { name, description, roleId, action, resource, condition, effect }
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE',
        resource: 'Policy',
        details: `Created policy ${policy.name}`
      }
    });

    res.status(201).json(policy);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create policy', error });
  }
});

router.delete('/:id', hasRole(['Tech Admin']), async (req: AuthRequest, res) => {
  const { id } = req.params;
  try {
    const policy = await prisma.policy.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'DELETE',
        resource: 'Policy',
        details: `Deleted policy ${policy.name}`
      }
    });

    res.json({ message: 'Policy deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete policy', error });
  }
});

export default router;
