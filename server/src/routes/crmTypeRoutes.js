import { Router } from 'express';
import {
  getAllCrmTypes,
  getCrmTypeById,
  createCrmType,
  updateCrmType,
  deleteCrmType,
} from '../controllers/crmTypeController.js';

const router = Router();

router.get('/', getAllCrmTypes);
router.get('/:id', getCrmTypeById);
router.post('/', createCrmType);
router.put('/:id', updateCrmType);
router.delete('/:id', deleteCrmType);

export default router;
