import { Router } from 'express';
import {
  createSellBill,
  getSellBills,
  getSellBillById,
  updateSellBill,
  deleteSellBill,
  getPaymentsByBillId,
  addPaymentToBill,
  getMonthlyRevenue,
  getTodayRevenue,
  getPendingRevenue
} from '../controllers/sell.controller';

const router = Router();

router.post('/', createSellBill);
router.get('/', getSellBills);
router.get('/monthly-revenue', getMonthlyRevenue);
router.get('/today-revenue', getTodayRevenue);
router.get('/pending-revenue', getPendingRevenue); 
router.get('/:id', getSellBillById);
router.put('/:id', updateSellBill);
router.delete('/:id', deleteSellBill);
router.get('/:id/payments', getPaymentsByBillId); 
router.post('/:id/payments', addPaymentToBill);

export default router;