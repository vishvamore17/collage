import { Request, Response } from 'express';
import { db } from '../db/index';
import { purchaseTable, purchasepaymentTable, dealerTable } from '../db/schema';
import { v4 as uuidv4 } from 'uuid';
import { eq, desc, like, or, and } from 'drizzle-orm';

const generatePurchaseId = async (): Promise<string> => {
  const today = new Date();

  const monthLetter = String.fromCharCode(65 + today.getMonth()); 

  const dayDigits = today.getDate().toString().padStart(2, '0');

  const yearLastTwoDigits = today.getFullYear().toString().slice(-2);

  const todayPattern = `PO-${dayDigits}${monthLetter}${yearLastTwoDigits}%`;
  const todayPurchases = await db
    .select()
    .from(purchaseTable)
    .where(like(purchaseTable.purchaseId, todayPattern));

  const sequenceNumber = todayPurchases.length + 1;

  return `PO-${dayDigits}${monthLetter}${yearLastTwoDigits}${sequenceNumber
    .toString()
    .padStart(2, '0')}`;
};

export const createPurchase = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const id = uuidv4();

    const purchaseId = await generatePurchaseId();
    const dealerResult = await db.select().from(dealerTable).where(eq(dealerTable.id, data.dealerId));
    
    if (dealerResult.length === 0) {
      return res.status(404).json({ success: false, message: 'Dealer not found' });
    }

    console.log('Generated Purchase ID:', purchaseId); 

    const totalAmount = parseFloat(data.totalAmount);
    const paidAmount = data.paidAmount || 0;
    const dueAmount = totalAmount - paidAmount;
    const dealer = dealerResult[0];
    const purchaseData = {
      id,
      purchaseId,
      dealerId: data.dealerId,
      dealerCode: dealer.code,
      dealerName: data.dealerName,
      dealerContact: data.dealerContact,
      dealerEmail: data.dealerEmail,
      dealerAddress: data.dealerAddress,
      dealerType: dealer.dealerType,
      companyName: dealer.dealerType === 'company' ? dealer.companyName : '', 
      contactPerson: dealer.contactPerson,
      items: JSON.stringify(data.items),
      totalAmount: totalAmount,
      paidAmount: paidAmount,
      dueAmount: dueAmount,
      status: "PENDING" as "PENDING",
       arrivalDate: data.arrivalDate || '',
      purchaseDate: data.purchaseDate || new Date().toISOString(),
      expectedDelivery: data.expectedDelivery,
      receivedDate: data.receivedDate,
      remarks: data.remarks || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    console.log('Purchase data to insert:', purchaseData); 
    await db.insert(purchaseTable).values(purchaseData);

    res.status(201).json({ 
      success: true, 
      message: 'Purchase created successfully', 
      id,
      purchaseId 
    });
  } catch (error) {
    console.error('Error creating Purchase:', error);
    res.status(500).json({ success: false, message: 'Failed to create Purchase' });
  }
};


export const getPurchases = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    let baseQuery = db.select().from(purchaseTable);
    let query;

    if (search && typeof search === 'string') {
      const searchTerm = `%${search}%`;
      query = baseQuery.where(
        or(
          like(purchaseTable.purchaseId, searchTerm),
          like(purchaseTable.dealerName, searchTerm),
          like(purchaseTable.dealerContact, searchTerm),
          like(purchaseTable.dealerAddress, searchTerm)
        )
      );
    } else {
      query = baseQuery;
    }

    const result = await query.orderBy(desc(purchaseTable.createdAt));

    const purchasesWithPayments = await Promise.all(
      result.map(async (p) => {
        const payments = await db
          .select()
          .from(purchasepaymentTable)
          .where(eq(purchasepaymentTable.purchaseId, p.id))
          .orderBy(desc(purchasepaymentTable.createdAt));

        return {
          ...p,
          items: JSON.parse(p.items),
          payments: payments
        };
      })
    );

    res.json({ success: true, Purchases: purchasesWithPayments });
  } catch (error) {
    console.error('Error fetching Purchases:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch Purchases' });
  }
};

export const getPurchaseById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.select().from(purchaseTable).where(eq(purchaseTable.id, id));

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase not found' });
    }

    const payments = await db
      .select()
      .from(purchasepaymentTable)
      .where(eq(purchasepaymentTable.purchaseId, id))
      .orderBy(desc(purchasepaymentTable.createdAt));

    const purchase = {
      ...result[0],
      items: JSON.parse(result[0].items),
      payments: payments
    };

    res.json({ success: true, Purchase: purchase });
  } catch (error) {
    console.error('Error fetching Purchase:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch Purchase' });
  }
};

export const updatePurchase = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const result = await db.update(purchaseTable)
      .set({
        ...data,
        items: data.items ? JSON.stringify(data.items) : undefined,
        updatedAt: new Date().toISOString()
      })
      .where(eq(purchaseTable.id, id))
      .returning();

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase not found' });
    }

    const updatedPurchase = {
      ...result[0],
      items: JSON.parse(result[0].items)
    };

    res.json({ success: true, message: 'Purchase updated successfully', Purchase: updatedPurchase });
  } catch (error) {
    console.error('Error updating Purchase:', error);
    res.status(500).json({ success: false, message: 'Failed to update Purchase' });
  }
};

export const markAsReceived = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { inspection, receivedDate } = req.body;
        
        const result = await db.update(purchaseTable)
            .set({
                status: 'RECEIVED',
                receivedDate: receivedDate,
                updatedAt: new Date().toISOString(),
                inspection: inspection ? JSON.stringify(inspection) : null
            })
            .where(eq(purchaseTable.id, id))
            .returning();

        if (result.length === 0) {
            return res.status(404).json({ success: false, message: 'Purchase not found' });
        }

        const updatedPurchase = {
            ...result[0],
            items: JSON.parse(result[0].items),
            inspection: result[0].inspection ? JSON.parse(result[0].inspection) : null
        };

        res.json({ 
            success: true, 
            message: 'Purchase marked as received', 
            purchase: updatedPurchase 
        });
    } catch (error) {
        console.error('Error marking purchase as received:', error);
        res.status(500).json({ success: false, message: 'Failed to mark purchase as received' });
    }
};

export const deletePurchase = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await db.delete(purchasepaymentTable).where(eq(purchasepaymentTable.purchaseId, id));

    const result = await db.delete(purchaseTable)
      .where(eq(purchaseTable.id, id))
      .returning();

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Purchase not found' });
    }

    res.json({ success: true, message: 'Purchase deleted successfully' });
  } catch (error) {
    console.error('Error deleting Purchase:', error);
    res.status(500).json({ success: false, message: 'Failed to delete Purchase' });
  }
};
export const getPurchasesByStatus = async (req: Request, res: Response) => {
  try {
    const { status } = req.params;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const statusUpper = status.toUpperCase();
    let validStatus: 'PENDING' | 'RECEIVED';

    if (statusUpper === 'PENDING' || statusUpper === 'PEND') {
      validStatus = 'PENDING';
    } else if (statusUpper === 'RECEIVED' || statusUpper === 'RECEIVE') {
      validStatus = 'RECEIVED';
    } else {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid status value. Use "pending" or "received"' 
      });
    }

    console.log(`📋 Fetching purchases with status: ${validStatus}`);

    const purchases = await db
      .select()
      .from(purchaseTable)
      .where(eq(purchaseTable.status, validStatus))
      .orderBy(desc(purchaseTable.createdAt));

    console.log(`✅ Found ${purchases.length} purchases with status ${validStatus}`);

    const parsedPurchases = purchases.map((p) => ({
      ...p,
      items: p.items ? JSON.parse(p.items) : [],
    }));

    res.json({ 
      success: true, 
      purchases: parsedPurchases,
      count: parsedPurchases.length 
    });
  } catch (error) {
    console.error('Error fetching purchases by status:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to fetch purchases by status' 
    });
  }
};