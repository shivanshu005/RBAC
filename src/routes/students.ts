import { Router } from 'express';
import prisma from '../lib/prisma';
import { authenticate, AuthRequest } from '../middleware/auth';
import { checkPermission } from '../middleware/rbac';
import { enforcePolicy } from '../middleware/policy';

const router = Router();

router.use(authenticate);

router.get('/', enforcePolicy('READ', 'Student'), async (req: AuthRequest, res) => {
  try {
    let where: any = {};
    
    // If student, only see own data (this could also be a policy, but hardcoded here for safety)
    if (req.user?.roles.includes('Student')) {
      where.email = req.user.email;
    }

    // If Class Advisor, only see assigned students
    if (req.user?.roles.includes('Class Advisor')) {
      where.advisorId = req.user.id;
    }

    const students = await prisma.student.findMany({
      where,
      include: { advisor: { select: { name: true, email: true } } }
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch students', error });
  }
});

router.post('/', checkPermission('CREATE_STUDENT'), async (req: AuthRequest, res) => {
  const { name, email, department, marks, attendance, placementInfo, advisorId } = req.body;
  try {
    const student = await prisma.student.create({
      data: { name, email, department, marks, attendance, placementInfo, advisorId }
    });
    
    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'CREATE',
        resource: 'Student',
        details: `Created student ${student.name}`
      }
    });

    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create student', error });
  }
});

router.put('/:id', enforcePolicy('UPDATE', 'Student'), async (req: AuthRequest, res) => {
  const { id } = req.params;
  const data = req.body;
  try {
    const student = await prisma.student.update({
      where: { id },
      data
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'UPDATE',
        resource: 'Student',
        details: `Updated student ${student.name}`
      }
    });

    res.json(student);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update student', error });
  }
});

router.delete('/:id', checkPermission('DELETE_STUDENT'), enforcePolicy('DELETE', 'Student'), async (req: AuthRequest, res) => {
  const { id } = req.params;
  try {
    const student = await prisma.student.delete({ where: { id } });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id,
        action: 'DELETE',
        resource: 'Student',
        details: `Deleted student ${student.name}`
      }
    });

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete student', error });
  }
});

export default router;
