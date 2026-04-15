import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import prisma from '../lib/prisma';

export const checkPermission = (permissionName: string) => {
  return async (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const userRoles = await prisma.userRole.findMany({
      where: { userId: req.user.id },
      include: {
        role: {
          include: {
            permissions: {
              include: {
                permission: true
              }
            }
          }
        }
      }
    });

    const hasPermission = userRoles.some(ur => 
      ur.role.permissions.some(rp => rp.permission.name === permissionName) ||
      ur.role.name === 'Tech Admin'
    );

    if (!hasPermission) {
      return res.status(403).json({ message: 'Forbidden: Insufficient permissions' });
    }

    next();
  };
};

export const hasRole = (roleNames: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });

    const hasRequiredRole = req.user.roles.some(role => roleNames.includes(role)) || req.user.roles.includes('Tech Admin');

    if (!hasRequiredRole) {
      return res.status(403).json({ message: 'Forbidden: Insufficient role' });
    }

    next();
  };
};
