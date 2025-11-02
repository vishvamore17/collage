import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const userTable = sqliteTable('register', {
  id: text('id').primaryKey(), 
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  role: text('role').notNull().default('engineer'),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const userEmailIndex = index('user_email_idx').on(userTable.email);

export const engineerTable = sqliteTable('engineer', {
  id: text('id').primaryKey(), 
  engineerName: text('engineerName').notNull(),
  address: text('address').notNull(),
  contactNumber: text('contactNumber').notNull(),
  email: text('email').notNull(),
  aadharNumber: text('aadharNumber').notNull(),
  panNumber: text('panNumber').notNull(),
  city : text('city').notNull(),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const orderTable = sqliteTable('order', {
  id: text('id').primaryKey(),
  serviceboyName: text('serviceboyName').notNull(),
  serviceType: text('serviceType').notNull(),
  clientName: text('clientName').notNull(),
  phoneNumber: text('phoneNumber').notNull(),
  address: text('address').notNull(),
  billAmount: integer('billAmount').notNull(),
  status: text('status').notNull(),
  serviceDate: text('serviceDate').notNull(),
  serviceTime: text('serviceTime').notNull(),
  serviceboyEmail: text('serviceboyEmail').notNull(),
  serviceboyContactNumber: text('serviceboyContactNumber').notNull(),
  completedAt: text('completedAt').default(new Date().toISOString()),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const billTable = sqliteTable('bill', {
  id: text('id').primaryKey(),
  serviceboyName: text('serviceboyName').notNull(),
  serviceType: text('serviceType').notNull(),
  customerName: text('customerName').notNull(),
  contactNumber: text('contactNumber').notNull(),
  address: text('address').notNull(),
  serviceCharge: integer('serviceCharge').notNull(),
  notes: text('notes').notNull(),
  paymentMethod: text('paymentMethod').notNull(),
  total: text('total').notNull(),
  cashGiven: text('cashGiven').notNull(),
  change: text('change').notNull(), 
  date: text('date').default(new Date().toISOString()),
  billNumber: text('billNumber').notNull(),
  status: text('status').notNull(),
  signature: text('signature').notNull(),
  gstPercentage: integer('gstPercentage').notNull(),
  engineerCommission: integer('engineerCommission').notNull(),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const monthlyRevenueTable = sqliteTable('monthly_revenue', {
  id: text('id').primaryKey(),
  month: text('month').notNull(), 
  year: text('year').notNull(),   
  total: integer('total').notNull(),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const paymentTable = sqliteTable('payment', {
  id: text('id').primaryKey(),
  engineerId: text('engineerId').notNull(),
  engineerName: text('engineerName').notNull(),
  amount: integer('amount').notNull(),
  date: text('date').default(new Date().toISOString()),
  createdAt: text("created_at").default(new Date().toISOString()),
  updatedAt: text("updated_at").default(new Date().toISOString()),
});

export const paymentEngineerIdIndex = index('payment_engineer_id_idx').on(paymentTable.engineerId);
export const paymentDateIndex = index('payment_date_idx').on(paymentTable.date);

export const notificationTable = sqliteTable('notification', {
  id: text('id').primaryKey(),
  description: text('description').notNull(),
  userEmail: text('userEmail').notNull(),
  createdAt: text('createdAt').default(new Date().toISOString()),
});

export const notificationUserEmailIndex = index('notification_user_email_idx').on(notificationTable.userEmail);

export const adminNotificationTable = sqliteTable('admin_notification', {
  id: text('id').primaryKey(),
  description: text('description').notNull(),
  userEmail: text('userEmail').notNull(),
  createdAt: text('createdAt').default(new Date().toISOString()),
});

  export const photoTable = sqliteTable('photo', {
    id: text('id').primaryKey(),
    beforeImageUrl: text('before_image_url').notNull(),
    afterImageUrl: text('after_image_url'),
    notes: text('notes'),
    date: text('date').notNull(),
    userEmail: text('user_email').notNull(),
    createdAt: text('created_at').default(new Date().toISOString()),
    updatedAt: text('updated_at').default(new Date().toISOString()),
  });

  export const engineerSummaryTable = sqliteTable('engineer_summary', {
    id: text('id').primaryKey(),
    engineerId: text('engineerId').notNull(),
    engineerName: text('engineerName').notNull(),
    month: text('month').notNull(), 
    year: text('year').notNull(),
    monthlyCommission: integer('monthlyCommission').notNull().default(0),
    monthlyPaid: integer('monthlyPaid').notNull().default(0),
    pendingAmount: integer('pendingAmount').notNull().default(0),
    createdAt: text("created_at").default(new Date().toISOString()),
    updatedAt: text("updated_at").default(new Date().toISOString()),
  });

  export const engineerSummaryEngineerIdIndex = index('engineer_summary_engineer_id_idx').on(engineerSummaryTable.engineerId);
  export const engineerSummaryMonthYearIndex = index('engineer_summary_month_year_idx').on(
    engineerSummaryTable.month,
    engineerSummaryTable.year
  );

export const dealerTable = sqliteTable('dealer', {
  id: text('id').primaryKey(),
  code: text('code').notNull(), 
  dealerType: text('dealer_type', { enum: ['person', 'company'] }).notNull(),
  companyName: text('company_name'),
  contactPerson: text('contact_person').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  pincode: text('pincode'),
  bankName: text('bank_name'),
  accountHolderName: text('account_holder_name'),
  accountNumber: text('account_number'),
  ifscCode: text('ifsc_code'),
  remarks: text('remarks'),
  createdAt: text('created_at').default(new Date().toISOString()),
  updatedAt: text('updated_at').default(new Date().toISOString()),
});

export const dealerEmailIndex = index('dealer_email_idx').on(dealerTable.email);

export const purchaseTable = sqliteTable('purchase', {
  id: text('id').primaryKey(),
  purchaseId: text('purchase_id').notNull(),
  purchaseDate: text('purchase_date').notNull(),
  dealerId: text('dealer_id').notNull(),
  dealerCode: text('dealer_code').notNull(),
  dealerName: text('dealer_name').notNull(),
  dealerContact: text('dealer_contact').notNull(),
  dealerEmail: text('dealer_email'),
  dealerAddress: text('dealer_address'),
  dealerType: text('dealer_type', { enum: ['person', 'company'] }).notNull(),
  companyName: text('company_name'),
  contactPerson: text('contact_person').notNull(),
  items: text('items').notNull(),
  totalAmount: integer('total_amount').notNull(),
  dueDate: text('due_date'),
  arrivalDate: text('arrival_date'), 
  remarks: text('remarks'),
  status: text('status', { 
    enum: ['PENDING', 'RECEIVED'] 
  }).notNull().default('PENDING'),
    paidAmount: integer('paid_amount').default(0),
  dueAmount: integer('due_amount').default(0),
  receivedDate: text('received_date'),
    inspection: text('inspection'),
  createdAt: text('created_at').default(new Date().toISOString()),
  updatedAt: text('updated_at').default(new Date().toISOString()),
});

export const purchasepaymentTable = sqliteTable('purchase-payment', {
  id: text('id').primaryKey(),
  purchaseId: text('purchase_id').notNull(),
  amount: integer('amount').notNull(),
  paymentDate: text('payment_date').notNull(),
  paymentMethod: text('payment_method').notNull(),
  referenceNumber: text('reference_number'),
  remarks: text('remarks'),
  createdAt: text('created_at').default(new Date().toISOString()),
  updatedAt: text('updated_at').default(new Date().toISOString()),
});

export const purchasePurchaseIdIndex = index('purchase_purchase_id_idx').on(purchaseTable.purchaseId);
export const purchaseDealerIdIndex = index('purchase_dealer_id_idx').on(purchaseTable.dealerId);
export const purchaseStatusIndex = index('purchase_status_idx').on(purchaseTable.status);
export const purchaseCreatedAtIndex = index('purchase_created_at_idx').on(purchaseTable.createdAt);
export const paymentPurchaseIdIndex = index('payment_purchase_id_idx').on(purchasepaymentTable.purchaseId);

export const sellTable = sqliteTable('sell_bills', {
  id: text('id').primaryKey(),
  billCode: text('bill_code').notNull(),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone').notNull(),
  customerEmail: text('customer_email'),
  address: text('address'),
  city: text('city'),
  state: text('state'),
  pincode: text('pincode'),
  items: text('items').notNull(),
  deliveryDate: text('delivery_date').notNull(),
  paymentMode: text('payment_mode').notNull(),
  paidAmount: integer('paid_amount').notNull(),
  totalAmount: integer('total_amount').notNull(),
  dueAmount: integer('due_amount').notNull(),
  dueDate: text('due_date'),
  remarks: text('remarks'),
  payments: text('payments').notNull(), 
  createdAt: text('created_at').default(new Date().toISOString()),
  updatedAt: text('updated_at').default(new Date().toISOString()),
});