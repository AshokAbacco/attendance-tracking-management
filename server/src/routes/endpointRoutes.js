import { Router } from 'express';
import {
  getAllEndpoints,
  getEndpointById,
  createEndpoint,
  updateEndpoint,
  deleteEndpoint,
} from '../controllers/endpointController.js';

const router = Router();

router.get('/', getAllEndpoints);
router.get('/:id', getEndpointById);
router.post('/', createEndpoint);
router.put('/:id', updateEndpoint);
router.delete('/:id', deleteEndpoint);

export default router;
