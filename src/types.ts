export interface Product {
  id: string;
  productCode: string;
  name: string;
  category: string;
  brand?: string;
  hsnCode?: string;
  gst?: number;
  mrp: number;
  dealerPrice?: number;
  customerPrice: number;
  unit?: string;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  description?: string;
  specifications?: string;
  imageUrl?: string;
  createdAt?: string;
}

export interface Customer {
  id: string;
  loginId: string;
  dealerCode?: string;
  password?: string;
  companyName: string;
  contactPerson: string;
  email: string;
  mobile: string;
  gstNumber: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  creditLimit?: number;
  status: 'Active' | 'Inactive';
}

export interface Category {
  id: string;
  name: string;
  parentCategory: string;
  displayOrder: number;
  status: 'Active' | 'Inactive';
  imageUrl?: string;
  discount?: number;
}

export interface Quotation {
  id: string;
  customerName: string;
  date: string;
  total: number;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected';
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'New Product' | 'Price Update' | 'General';
  status: 'Draft' | 'Published';
  createdAt: string;
  publishedAt?: string;
}
