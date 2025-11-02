import { Router } from 'express';
import {
  createPurchase,
  getPurchases,
  getPurchaseById,
  updatePurchase,
  deletePurchase,
  markAsReceived,
  getPurchasesByStatus
} from '../controllers/purchase.controller';
import {
  addPayment,
  getPaymentsByPurchase,
  deletePayment
} from '../controllers/purchasebill.controller';

const router = Router();

router.post('/', createPurchase);
router.get('/', getPurchases);
router.get('/:id', getPurchaseById);
router.put('/:id', updatePurchase);
router.delete('/:id', deletePurchase);
router.patch('/:id/received', markAsReceived);

router.post('/:purchaseId/payments', addPayment);
router.get('/:purchaseId/payments', getPaymentsByPurchase);
router.delete('/payments/:paymentId', deletePayment);
router.get('/status/:status', getPurchasesByStatus);

export default router;