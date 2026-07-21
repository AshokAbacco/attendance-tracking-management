import { Router } from 'express';
import { receivePunch } from '../controllers/biometricController.js';
import { validatePunchPayload } from '../middleware/validateRequest.js';

const router = Router();

// The ONE common endpoint every biometric device/software points to.
router.post('/punch', validatePunchPayload, receivePunch);

export default router;
