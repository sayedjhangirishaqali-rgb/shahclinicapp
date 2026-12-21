import mongoose from "mongoose";

const { Schema } = mongoose;

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    detail: { type: String, default: "" },
  },
  { timestamps: true }
);

const MedicineSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    sku: { type: String, required: true, unique: true, trim: true },
    price: { type: Number, default: 0 },
    cost: { type: Number, default: 0 },
    quantity: { type: Number, default: 0 },
    detail: { type: String, default: "" },
    expiry: { type: String, default: "—" },
  },
  { timestamps: true }
);

const CustomerSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "—" },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
  },
  { timestamps: true }
);

const SupplierSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    company: { type: String, default: "" },
    address: { type: String, default: "" },
  },
  { timestamps: true }
);

const PatientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, default: "" },
    age: { type: String, default: "" },
    gender: { type: String, default: "Female" },
    doctor: { type: String, default: "" },
    date: { type: String, required: true },
    time: { type: String, required: true },
    reason: { type: String, default: "" },
    fee: { type: Number, default: 0 },
    status: { type: String, default: "Booked" },
  },
  { timestamps: true }
);

const InvoiceItemSchema = new Schema(
  {
    medicineId: { type: Schema.Types.ObjectId, ref: "Medicine" },
    name: { type: String, default: "" },
    qty: { type: Number, default: 0 },
    price: { type: Number, default: 0 },
  },
  { _id: false }
);

const PaymentSchema = new Schema(
  {
    amount: { type: Number, default: 0 },
    date: { type: String, default: "" },
    method: { type: String, default: "Cash" },
  },
  { _id: false }
);

const SaleSchema = new Schema(
  {
    customerId: { type: Schema.Types.ObjectId, ref: "Customer" },
    customerName: { type: String, default: "" },
    date: { type: String, required: true },
    items: { type: [InvoiceItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    due: { type: Number, default: 0 },
    status: { type: String, default: "Unpaid" },
    method: { type: String, default: "Credit" },
    note: { type: String, default: "" },
    payments: { type: [PaymentSchema], default: [] },
  },
  { timestamps: true }
);

const PurchaseSchema = new Schema(
  {
    supplierId: { type: Schema.Types.ObjectId, ref: "Supplier" },
    supplierName: { type: String, default: "" },
    date: { type: String, required: true },
    items: { type: [InvoiceItemSchema], default: [] },
    subtotal: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    due: { type: Number, default: 0 },
    status: { type: String, default: "Unpaid" },
    method: { type: String, default: "Credit" },
    note: { type: String, default: "" },
    payments: { type: [PaymentSchema], default: [] },
  },
  { timestamps: true }
);

const PatientChargeSchema = new Schema(
  {
    patientId: { type: Schema.Types.ObjectId, ref: "Patient" },
    patientName: { type: String, default: "" },
    date: { type: String, required: true },
    service: { type: String, default: "" },
    doctor: { type: String, default: "" },
    amount: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    paid: { type: Number, default: 0 },
    due: { type: Number, default: 0 },
    status: { type: String, default: "Unpaid" },
    method: { type: String, default: "Credit" },
    note: { type: String, default: "" },
    payments: { type: [PaymentSchema], default: [] },
  },
  { timestamps: true }
);

const CustomerPurchaseSchema = new Schema(
  {
    item: { type: String, required: true, trim: true },
    qty: { type: Number, default: 1 },
    price: { type: Number, default: 0 },
    date: { type: String, default: "" },
    note: { type: String, default: "" },
    source: { type: String, default: "customer" },
  },
  { _id: true }
);

const CustomerAuthSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, unique: true },
    name: { type: String, default: "" },
    phone: { type: String, default: "" },
    verified: { type: Boolean, default: false },
    verifiedAt: { type: Date, default: null },
    lastOtpSentAt: { type: Date, default: null },
    // History of past purchases (customer-added or from sales invoices)
    purchases: { type: [CustomerPurchaseSchema], default: [] },
    // Interests / preferences for future purchases
    interests: { type: [String], default: [] },
    // Optional reminder notes for future purchase
    futureNotes: { type: String, default: "" },
  },
  { timestamps: true }
);

const OtpCodeSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    used: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const MessageSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    subject: { type: String, default: "General Enquiry" },
    type: { type: String, default: "other" },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "replied"], default: "new" },
    reply: { type: String, default: "" },
    repliedAt: { type: Date, default: null },
    emailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
export const Medicine = mongoose.models.Medicine || mongoose.model("Medicine", MedicineSchema);
export const Customer = mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);
export const Supplier = mongoose.models.Supplier || mongoose.model("Supplier", SupplierSchema);
export const Patient = mongoose.models.Patient || mongoose.model("Patient", PatientSchema);
export const Sale = mongoose.models.Sale || mongoose.model("Sale", SaleSchema);
export const Purchase = mongoose.models.Purchase || mongoose.model("Purchase", PurchaseSchema);
export const PatientCharge = mongoose.models.PatientCharge || mongoose.model("PatientCharge", PatientChargeSchema);
export const CustomerAuth = mongoose.models.CustomerAuth || mongoose.model("CustomerAuth", CustomerAuthSchema);
export const OtpCode = mongoose.models.OtpCode || mongoose.model("OtpCode", OtpCodeSchema);
export const Message = mongoose.models.Message || mongoose.model("Message", MessageSchema);
