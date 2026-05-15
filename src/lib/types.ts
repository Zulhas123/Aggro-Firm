export type Role = "admin" | "owner" | "customer";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
};

export type AnimalType = "goru" | "goat" | "chagol" | "dumba" | "uot" | "bara" | "other";

export type Animal = {
  id: string;
  type: AnimalType;
  title: string;
  description: string;
  imageUrl: string;
  videoUrl?: string;
  listedPrice?: number;
  ownerId: string;
  isActive: boolean;
  createdAt: string;
};

export type Address = {
  id: string;
  userId: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  createdAt: string;
};

export type PriceInquiry = {
  id: string;
  animalId: string;
  customerId?: string;
  guestName?: string;
  guestEmail?: string;
  message: string;
  offeredPrice?: number;
  status: "open" | "answered" | "closed";
  createdAt: string;
  answeredAt?: string;
};

export type OrderGuest = {
  name: string;
  email: string;
  phone: string;
};

export type OrderAddressSnapshot = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

export type Order = {
  id: string;
  customerId?: string;
  guest?: OrderGuest;
  animalId: string;
  quantity: number;
  unitPrice: number;
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";
  addressId?: string;
  shippingAddress: OrderAddressSnapshot;
  createdAt: string;
};

export type Delivery = {
  id: string;
  orderId: string;
  status: "queued" | "out_for_delivery" | "delivered" | "failed";
  trackingCode?: string;
  eta?: string;
  createdAt: string;
  updatedAt: string;
};

export type Invoice = {
  id: string;
  orderId: string;
  subtotal: number;
  tax: number;
  total: number;
  paid: boolean;
  createdAt: string;
  paidAt?: string;
};

export type DbShape = {
  users: User[];
  animals: Animal[];
  addresses: Address[];
  priceInquiries: PriceInquiry[];
  orders: Order[];
  deliveries: Delivery[];
  invoices: Invoice[];
};
