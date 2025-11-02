// services/purchaseApi.ts

type PurchaseItem = {
  id: string;
  itemTypes: string;
  pipeDimension: string;
  tonUnit: string;
  brandName: string;
  modelNumber: string;
  quantity: string;
  unitPrice: string;
  totalAmount: string;
  arrivalDate: string;
};

type Payment = {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMethod: string;
  referenceNumber: string;
  remarks: string;
  createdAt: string;
  purchaseId?: string;
  billNumber?: string;
  dealerName?: string;
  engineerId?: string;
  engineerName?: string;
};

type PurchaseBillData = {
  id: string;
  purchaseId: string;
  purchaseDate: string;
  dealerId: string;
  dealerName: string;
  dealerContact: string;
  dealerEmail: string;
  dealerAddress: string;
  items: PurchaseItem[];
  totalAmount: string;
  dueDate?: string;
  remarks: string;
  status: 'PENDING' | 'RECEIVED';
  paidAmount?: number;
  dueAmount?: number;
  payments?: Payment[];
  receivedDate?: string;
  createdAt: string;
  updatedAt: string;
};

// Add your backend URL here
const YOUR_BACKEND_URL = `http://192.168.1.3:3000`;
const API_BASE_URL = `${YOUR_BACKEND_URL}`;

export const purchaseApi = {
  // Purchase CRUD operations
  async getPurchaseById(id: string): Promise<PurchaseBillData> {
    const response = await fetch(`${API_BASE_URL}/purchase/${id}`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch purchase: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    return data.Purchase;
  },

  async getAllPurchases(): Promise<PurchaseBillData[]> {
    const response = await fetch(`${API_BASE_URL}/purchase`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch purchases: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    return data.Purchases || [];
  },

  async updatePurchase(id: string, data: any): Promise<PurchaseBillData> {
    const response = await fetch(`${API_BASE_URL}/purchase/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update purchase: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    return result.Purchase;
  },

async markAsReceived  (id: string, inspectionData: any) : Promise<PurchaseBillData>  {
           try {
        const response = await fetch(`${YOUR_BACKEND_URL}/purchase/${id}/received`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ 
                status: 'RECEIVED',
                receivedDate: new Date().toISOString().split('T')[0],
                inspection: inspectionData 
            }),
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error marking as received:', error);
        throw error;
    }
},

  async deletePurchase(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/purchase/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete purchase: ${response.status} - ${errorText}`);
    }
  },

  // Payment operations
  async addPayment(purchaseId: string, paymentData: any): Promise<PurchaseBillData> {
    const response = await fetch(`${API_BASE_URL}/purchase/${purchaseId}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to add payment: ${response.status} - ${errorText}`);
    }
    const result = await response.json();
    return result.purchase;
  },

  async getPayments(purchaseId: string): Promise<Payment[]> {
    const response = await fetch(`${API_BASE_URL}/purchase/${purchaseId}/payments`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch payments: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    return data.payments;
  },

  async deletePayment(paymentId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/purchase/payments/${paymentId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete payment: ${response.status} - ${errorText}`);
    }
  },

  // Payment Controller CRUD Operations
  async createPayment(paymentData: any): Promise<{ success: boolean; message: string; id: string }> {
    const response = await fetch(`${API_BASE_URL}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to create payment: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async getAllPaymentsWithFilters(filters?: {
    engineerId?: string;
    engineerName?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<Payment[]> {
    const queryParams = new URLSearchParams();
    if (filters?.engineerId) queryParams.append('engineerId', filters.engineerId);
    if (filters?.engineerName) queryParams.append('engineerName', filters.engineerName);
    if (filters?.startDate) queryParams.append('startDate', filters.startDate);
    if (filters?.endDate) queryParams.append('endDate', filters.endDate);

    const url = `${API_BASE_URL}/payments${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch payments: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async getPaymentsByEngineer(engineerId: string, engineerName?: string): Promise<Payment[]> {
    const url = engineerName 
      ? `${API_BASE_URL}/payments/engineer/${engineerId}/${engineerName}`
      : `${API_BASE_URL}/payments/engineer/${engineerId}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch payments by engineer: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async getCurrentMonthPayments(filters?: {
    engineerId?: string;
    engineerName?: string;
  }): Promise<Payment[]> {
    const queryParams = new URLSearchParams();
    if (filters?.engineerId) queryParams.append('engineerId', filters.engineerId);
    if (filters?.engineerName) queryParams.append('engineerName', filters.engineerName);

    const url = `${API_BASE_URL}/payments/current-month${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch current month payments: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async getPaymentById(paymentId: string): Promise<Payment> {
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`);
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch payment: ${response.status} - ${errorText}`);
    }
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || 'Payment not found');
    }
    return data.payment;
  },

  async updatePayment(paymentId: string, updateData: any): Promise<{ success: boolean; message: string; payment: Payment }> {
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to update payment: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async partialUpdatePayment(paymentId: string, updateData: any): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to partially update payment: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async deletePaymentRecord(paymentId: string): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/payments/${paymentId}`, {
      method: 'DELETE',
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete payment: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  async deleteMultiplePayments(paymentIds: string[]): Promise<{ success: boolean; message: string }> {
    const response = await fetch(`${API_BASE_URL}/payments`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: paymentIds }),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to delete multiple payments: ${response.status} - ${errorText}`);
    }
    return await response.json();
  },

  // Get all payments across all purchases (existing method)
  async getAllPayments(): Promise<Payment[]> {
    try {
      // First, get all purchases
      const allPurchases = await this.getAllPurchases();
      
      // Extract and flatten all payments with additional context
      const allPayments: Payment[] = [];
      
      allPurchases.forEach(purchase => {
        if (purchase.payments && purchase.payments.length > 0) {
          purchase.payments.forEach(payment => {
            allPayments.push({
              ...payment,
              purchaseId: purchase.id,
              billNumber: purchase.purchaseId,
              dealerName: purchase.dealerName
            });
          });
        }
      });
      
      // Sort by payment date (newest first)
      return allPayments.sort((a, b) => 
        new Date(b.paymentDate).getTime() - new Date(a.paymentDate).getTime()
      );
      
    } catch (error) {
      console.error('Error fetching all payments:', error);
      throw new Error('Failed to load all payments');
    }
  },
  
  // Get payments by bill ID (existing method)
  async getPaymentsByBill(billId: string): Promise<Payment[]> {
    try {
      const purchaseData = await this.getPurchaseById(billId);
      const payments = purchaseData.payments || [];
      
      // Add purchase context to each payment
      return payments.map(payment => ({
        ...payment,
        purchaseId: purchaseData.id,
        billNumber: purchaseData.purchaseId,
        dealerName: purchaseData.dealerName
      }));
      
    } catch (error) {
      console.error('Error fetching payments by bill:', error);
      throw new Error('Failed to load payments for this bill');
    }
  }
};