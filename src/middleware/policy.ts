import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import prisma from '../lib/prisma';

export const enforcePolicy = (action: string, resource: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    // Tech Admin bypasses all policies
    if (req.user.roles.includes('Tech Admin')) return next();

    const policies = await prisma.policy.findMany({
      where: {
        role: {
          name: { in: req.user.roles }
        },
        action,
        resource
      }
    });

    if (policies.length === 0) {
      // Default behavior: if no policy exists, check RBAC (which is handled by other middleware)
      // Or we can be strict and deny if no policy allows it. 
      // For this system, we'll assume RBAC is the base and Policies are additional constraints.
      return next();
    }

    for (const policy of policies) {
      if (policy.effect === 'DENY') {
        return res.status(403).json({ message: `Policy Denied: ${policy.name}` });
      }

      if (policy.condition) {
        try {
          const condition = JSON.parse(policy.condition);
          
          // Example condition: { "field": "id", "operator": "==", "value": "user.id" }
          // This is a simplified engine.
          if (condition.type === 'OWN_DATA_ONLY') {
            const resourceId = req.params.id || req.body.id;
            if (resourceId !== req.user.id) {
              return res.status(403).json({ message: 'Policy Violation: You can only access your own data' });
            }
          }

          if (condition.type === 'DEPT_ONLY') {
            const user = await prisma.user.findUnique({ where: { id: req.user.id } });
            const student = await prisma.student.findUnique({ where: { id: req.params.id } });
            if (user?.department !== student?.department) {
              return res.status(403).json({ message: 'Policy Violation: You can only access students in your department' });
            }
          }
          
          // Add more condition types as needed
        } catch (e) {
          console.error('Policy condition evaluation failed', e);
        }
      }
    }

    next();
  };
};
