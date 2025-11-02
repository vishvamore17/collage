import { Request, Response } from 'express';
import { db } from '../db/index';
import { dealerTable } from '../db/schema';
import { v4 as uuidv4 } from 'uuid';
import { eq, desc, like, or } from 'drizzle-orm';

const generateDealerCode = async (): Promise<string> => {
  const today = new Date();
  const monthLetter = String.fromCharCode(65 + today.getMonth()); 
  const dayDigits = today.getDate().toString().padStart(2, '0');
  const yearLastTwoDigits = today.getFullYear().toString().slice(-2);
  const todayPattern = `DLR-${dayDigits}${monthLetter}${yearLastTwoDigits}%`;
  const todayDealers = await db
    .select()
    .from(dealerTable)
    .where(like(dealerTable.code, todayPattern));
  const sequenceNumber = todayDealers.length + 1;

  return `DLR-${dayDigits}${monthLetter}${yearLastTwoDigits}${sequenceNumber
    .toString()
    .padStart(2, '0')}`;
};

export const createDealer = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const id = uuidv4();
    
    const dealerCode = await generateDealerCode();
    
    await db.insert(dealerTable).values({
      id,
      code: dealerCode,
      dealerType: data.dealerType,
      companyName: data.companyName,
      contactPerson: data.contactPerson,
      phone: data.phone,
      email: data.email,
      address: data.address || '',
      city: data.city || '',
      state: data.state || '',
      pincode: data.pincode || '',
      bankName: data.bankName || '',
      accountHolderName: data.accountHolderName || '',
      accountNumber: data.accountNumber || '',
      ifscCode: data.ifscCode || '',
      remarks: data.remarks || '',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    
    res.status(201).json({ 
      success: true, 
      message: 'Dealer created successfully', 
      id,
      dealerCode
    });
  } catch (error) {
    console.error('Error creating dealer:', error);
    res.status(500).json({ success: false, message: 'Failed to create dealer' });
  }
};

export const getDealers = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    
    let baseQuery = db.select().from(dealerTable);
    let query;

    if (search && typeof search === 'string') {
      const searchTerm = `%${search}%`;
      query = baseQuery.where(
        or(
          like(dealerTable.code, searchTerm),
          like(dealerTable.companyName, searchTerm),
          like(dealerTable.contactPerson, searchTerm),
          like(dealerTable.phone, searchTerm),
          like(dealerTable.email, searchTerm),
          like(dealerTable.city, searchTerm)
        )
      );
    } else {
      query = baseQuery;
    }

    const result = await query.orderBy(desc(dealerTable.createdAt));
    res.json({ success: true, dealers: result });
  } catch (error) {
    console.error('Error fetching dealers:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dealers' });
  }
};

export const getDealerById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.select().from(dealerTable).where(eq(dealerTable.id, id));
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Dealer not found' });
    }
    
    res.json({ success: true, dealer: result[0] });
  } catch (error) {
    console.error('Error fetching dealer:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch dealer' });
  }
};

export const updateDealer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = req.body;
    
    const result = await db.update(dealerTable)
      .set({ 
        dealerType: data.dealerType,
        companyName: data.companyName,
        contactPerson: data.contactPerson,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        bankName: data.bankName,
        accountHolderName: data.accountHolderName,
        accountNumber: data.accountNumber,
        ifscCode: data.ifscCode,
        remarks: data.remarks,
        updatedAt: new Date().toISOString() 
      })
      .where(eq(dealerTable.id, id))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Dealer not found' });
    }
    
    res.json({ success: true, message: 'Dealer updated successfully', dealer: result[0] });
  } catch (error) {
    console.error('Error updating dealer:', error);
    res.status(500).json({ success: false, message: 'Failed to update dealer' });
  }
};

export const deleteDealer = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const result = await db.delete(dealerTable)
      .where(eq(dealerTable.id, id))
      .returning();
    
    if (result.length === 0) {
      return res.status(404).json({ success: false, message: 'Dealer not found' });
    }
    
    res.json({ success: true, message: 'Dealer deleted successfully' });
  } catch (error) {
    console.error('Error deleting dealer:', error);
    res.status(500).json({ success: false, message: 'Failed to delete dealer' });
  }
};