import { Request, Response } from 'express';
import { db } from '../db/index';
import { sellTable } from '../db/schema';
import { v4 as uuidv4 } from 'uuid';
import { eq, desc, like, or } from 'drizzle-orm';

const generateBillCode = async (): Promise<string> => {
  const today = new Date();
  const monthLetter = String.fromCharCode(65 + today.getMonth());
  const dayDigits = today.getDate().toString().padStart(2, '0');
  const yearLastTwoDigits = today.getFullYear().toString().slice(-2);
  const todayPattern = `BILL-${dayDigits}${monthLetter}${yearLastTwoDigits}%`;
  const todayBills = await db
    .select()
    .from(sellTable)
    .where(like(sellTable.billCode, todayPattern));
  const sequenceNumber = todayBills.length + 1;

  return `BILL-${dayDigits}${monthLetter}${yearLastTwoDigits}${sequenceNumber
    .toString()
    .padStart(2, '0')}`;
};

export const createSellBill = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const id = uuidv4();
    const billCode = await generateBillCode();

    await db.insert(sellTable).values({
      id,
      billCode  : billCode,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || '',
      address: data.address || '',
      city: data.city || '',
      state: data.state || '',
      pincode: data.pincode || '',
      items: JSON.stringify(data.items),
      deliveryDate: data.deliveryDate,
      paymentMode: data.paymentMode,
      paidAmount: data.paidAmount,
      totalAmount: data.totalAmount,
      dueAmount: data.dueAmount,
      dueDate: data.dueDate || '',
      remarks: data.remarks || '',
      payments: '[]', 
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.status(201).json({ success: true, message: 'Sell bill created successfully', id });
  } catch (error) {
    console.error('Error creating sell bill:', error);
    res.status(500).json({ success: false, message: 'Failed to create sell bill' });
  }
};

export const getSellBills = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;

    let baseQuery = db.select().from(sellTable);
    let query;

    if (search && typeof search === 'string') {
      const searchTerm = `%${search}%`;
      query = baseQuery.where(
        or(
          like(sellTable.billCode, searchTerm),
          like(sellTable.customerName, searchTerm),
          like(sellTable.customerPhone, searchTerm)
        )
      );
    } else {
      query = baseQuery;
    }

    const result = await query.orderBy(desc(sellTable.createdAt));

    const sellBills = result.map(bill => ({
      ...bill,
      items: JSON.parse(bill.items),
      payments: bill.payments ? JSON.parse(bill.payments) : []
    }));

    res.json({ success: true, sellBills });
  } catch (error) {
    console.error('Error fetching sell bills:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch sell bills' });
  }
};
export const getSellBillById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.select().from(sellTable).where(eq(sellTable.id, id));

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Sell bill not found' });
    }

    const sellBill = {
      ...result[0],
      items: JSON.parse(result[0].items),
      payments: result[0].payments ? JSON.parse(result[0].payments) : []
    };

    res.json({ success: true, sellBill });
  } catch (error) {
    console.error('Error fetching sell bill:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch sell bill' });
  }
};

export const updateSellBill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;

    const result = await db.update(sellTable)
      .set({
        billCode: data.billCode,
        customerName: data.customerName,
        customerPhone: data.customerPhone,
        customerEmail: data.customerEmail,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        items: data.items ? JSON.stringify(data.items) : undefined,
        deliveryDate: data.deliveryDate,
        paymentMode: data.paymentMode,
        paidAmount: data.paidAmount,
        totalAmount: data.totalAmount,
        dueAmount: data.dueAmount,
        dueDate: data.dueDate,
        remarks: data.remarks,
        updatedAt: new Date().toISOString()
      })
      .where(eq(sellTable.id, id))
      .returning();

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Sell bill not found' });
    }

    const updatedSellBill = {
      ...result[0],
      items: JSON.parse(result[0].items)
    };

    res.json({ success: true, message: 'Sell bill updated successfully', sellBill: updatedSellBill });
  } catch (error) {
    console.error('Error updating sell bill:', error);
    res.status(500).json({ success: false, message: 'Failed to update sell bill' });
  }
};

export const deleteSellBill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await db.delete(sellTable)
      .where(eq(sellTable.id, id))
      .returning();

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Sell bill not found' });
    }

    res.json({ success: true, message: 'Sell bill deleted successfully' });
  } catch (error) {
    console.error('Error deleting sell bill:', error);
    res.status(500).json({ success: false, message: 'Failed to delete sell bill' });
  }
};

export const getMonthlyRevenue = async (req: Request, res: Response) => {
  try {
    const year = Number(req.query.year);

    if (!year) {
      return res.status(400).json({
        success: false,
        message: "Year is required",
      });
    }

    const allBills = await db.select().from(sellTable);

    const monthlyData: { [key: number]: number } = {};
    
    allBills.forEach(bill => {
      try {
        if (bill.createdAt) {
          const billDate = new Date(bill.createdAt);
          const billYear = billDate.getFullYear();
          const billMonth = billDate.getMonth() + 1; 

          if (billYear === year) {
            monthlyData[billMonth] = (monthlyData[billMonth] || 0) + Number(bill.totalAmount || 0);
          }
        }
      } catch (error) {
        console.error('Error processing bill date:', bill.createdAt, error);
      }
    });

    const monthlyTotals = [];
    for (let month = 1; month <= 12; month++) {
      const monthName = new Date(year, month - 1).toLocaleString("default", { month: "long" });
      monthlyTotals.push({
        month: monthName,
        year,
        total: monthlyData[month] || 0,
      });
    }

    return res.json({
      success: true,
      monthlyTotals,
    });
  } catch (error: any) {
    console.error("Error fetching monthly revenue:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const getTodayRevenue = async (req: Request, res: Response) => {
  try {
    const allBills = await db.select().from(sellTable);

    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 0, 0, 0);
    const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59);

    let todayRevenue = 0;

    allBills.forEach(bill => {
      try {
        if (bill.createdAt) {
          const billDate = new Date(bill.createdAt);
          if (billDate >= startOfDay && billDate <= endOfDay) {
            todayRevenue += Number(bill.totalAmount || 0);
          }
        }
      } catch (error) {
        console.error("Error processing bill date:", bill.createdAt, error);
      }
    });

    return res.json({
      success: true,
      revenue: todayRevenue,
      date: today.toISOString().split("T")[0], 
    });
  } catch (error: any) {
    console.error("Error fetching today's revenue:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export const getPaymentsByBillId = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const result = await db.select()
      .from(sellTable)
      .where(eq(sellTable.id, id));

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Sell bill not found' });
    }

    const bill = result[0];
    const payments = bill.payments ? JSON.parse(bill.payments) : [];

    res.json({ success: true, payments });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch payments' });
  }
};

export const addPaymentToBill = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, paymentDate, paymentMode, remarks } = req.body;

    const result = await db.select()
      .from(sellTable)
      .where(eq(sellTable.id, id));

    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Sell bill not found' });
    }

    const bill = result[0];

    if (amount > bill.dueAmount) {
      return res.status(400).json({ success: false, message: 'Payment amount exceeds due amount' });
    }

    const existingPayments = bill.payments ? JSON.parse(bill.payments) : [];
    
    const newPayment = {
      id: uuidv4(),
      amount,
      paymentDate,
      paymentMode,
      remarks: remarks || '',
      createdAt: new Date().toISOString()
    };

    const updatedPayments = [...existingPayments, newPayment];

    const newPaidAmount = bill.paidAmount + amount;
    const newDueAmount = bill.totalAmount - newPaidAmount;

    await db.update(sellTable)
      .set({
        paidAmount: newPaidAmount,
        dueAmount: newDueAmount,
        payments: JSON.stringify(updatedPayments),
        updatedAt: new Date().toISOString()
      })
      .where(eq(sellTable.id, id));

    res.status(201).json({ success: true, message: 'Payment added successfully', paymentId: newPayment.id });
  } catch (error) {
    console.error('Error adding payment:', error);
    res.status(500).json({ success: false, message: 'Failed to add payment' });
  }
};

export const getPendingRevenue = async (req: Request, res: Response) => {
  try {
    const allBills = await db.select().from(sellTable);

    const pendingRevenue = allBills.reduce((total, bill) => {
      const due = Number(bill.dueAmount || 0);
      return total + (due > 0 ? due : 0);
    }, 0);

    return res.json({
      success: true,
      pendingRevenue,
      totalBills: allBills.length,
    });
  } catch (error: any) {
    console.error("Error fetching pending revenue:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};