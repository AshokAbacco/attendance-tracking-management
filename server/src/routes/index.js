import { Router } from 'express';
import biometricRoutes from './biometricRoutes.js';
import deviceRoutes from './deviceRoutes.js';
import endpointRoutes from './endpointRoutes.js';
import crmTypeRoutes from './crmTypeRoutes.js';
import authRoutes from './authRoutes.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

// Public — biometric devices forward here with no login, and login itself is public.
router.use('/biometric', biometricRoutes);
router.use('/auth', authRoutes);

// Admin/management endpoints — now require a valid JWT.
router.use('/devices', requireAuth, deviceRoutes);
router.use('/endpoints', requireAuth, endpointRoutes);
router.use('/crm-types', requireAuth, crmTypeRoutes);

export default router;