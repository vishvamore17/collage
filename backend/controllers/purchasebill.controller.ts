import { Request, Response } from 'express';
import { db } from '../db/index';
import { purchaseTable, purchasepaymentTable } from '../db/schema';
import { v4 as uuidv4 } from 'uuid';
import { eq, desc } from 'drizzle-orm';

export const addPayment = async (req: Request, res: Response) => {
  try {
    const { purchaseId } = req.params;
    const paymentData = req.body;

    const purchase = await db
      .select()
      .from(purchaseTable)
      .where(eq(purchaseTable.id, purchaseId))
      .limit(1);

    if (purchase.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase not found' });
    }

    const currentPurchase = purchase[0];
    const paymentAmount = parseFloat(paymentData.amount);

    const currentPaidAmount = currentPurchase.paidAmount || 0;
    const newPaidAmount = currentPaidAmount + paymentAmount;
    const newDueAmount = currentPurchase.totalAmount - newPaidAmount;

    const paymentId = uuidv4();
    await db.insert(purchasepaymentTable).values({
      id: paymentId,
      purchaseId,
      amount: paymentAmount,
      paymentDate: paymentData.paymentDate,
      paymentMethod: paymentData.paymentMethod,
      referenceNumber: paymentData.referenceNumber || null,
      remarks: paymentData.remarks || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    const updatedPurchase = await db.update(purchaseTable)
      .set({
        paidAmount: newPaidAmount,
        dueAmount: newDueAmount,
        status: newDueAmount <= 0 ? 'RECEIVED' : 'PENDING',
        updatedAt: new Date().toISOString()
      })
      .where(eq(purchaseTable.id, purchaseId))
      .returning();

    const purchaseWithPayments = {
      ...updatedPurchase[0],
      items: JSON.parse(updatedPurchase[0].items),
      payments: await db
        .select()
        .from(purchasepaymentTable)
        .where(eq(purchasepaymentTable.purchaseId, purchaseId))
        .orderBy(desc(purchasepaymentTable.createdAt))
    };

    res.status(201).json({
      success: true,
      message: 'Payment added successfully',
      purchase: purchaseWithPayments
    });
  } catch (error) {
    console.error('Error adding payment:', error);
    res.status(500).json({ success: false, message: 'Failed to add payment' });
  }
};

export const getPaymentsByPurchase = async (req: Request, res: Response) => {
  try {
    const { purchaseId } = req.params;

    const payments = await db
      .select()
      .from(purchasepaymentTable)
      .where(eq(purchasepaymentTable.purchaseId, purchaseId))
      .orderBy(desc(purchasepaymentTable.createdAt));

    res.json({ success: true, payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch payments' });
  }
};

export const deletePayment = async (req: Request, res: Response) => {
  try {
    const { paymentId } = req.params;

    const payment = await db
      .select()
      .from(purchasepaymentTable)
      .where(eq(purchasepaymentTable.id, paymentId))
      .limit(1);

    if (payment.length === 0) {
      return res.status(404).json({ success: false, message: 'Payment not found' });
    }

    const paymentData = payment[0];

    await db.delete(purchasepaymentTable).where(eq(purchasepaymentTable.id, paymentId));

    const purchase = await db
      .select()
      .from(purchaseTable)
      .where(eq(purchaseTable.id, paymentData.purchaseId))
      .limit(1);

    if (purchase.length > 0) {
      const currentPurchase = purchase[0];
      const remainingPayments = await db
        .select()
        .from(purchasepaymentTable)
        .where(eq(purchasepaymentTable.purchaseId, paymentData.purchaseId));

      const totalPaid = remainingPayments.reduce((sum, payment) => sum + payment.amount, 0);
      const newDueAmount = currentPurchase.totalAmount - totalPaid;

      await db.update(purchaseTable)
        .set({
          paidAmount: totalPaid,
          dueAmount: newDueAmount,
          status: newDueAmount <= 0 ? 'RECEIVED' : 'PENDING',
          updatedAt: new Date().toISOString()
        })
        .where(eq(purchaseTable.id, paymentData.purchaseId));
    }

    res.json({ success: true, message: 'Payment deleted successfully' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ success: false, message: 'Failed to delete payment' });
  }
};