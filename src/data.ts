import { Customer, Product, Category, AppNotification } from './types';

export const initialCustomers: Customer[] = [
  { 
    id: '1', 
    loginId: 'cust1', 
    password: 'password',
    companyName: 'Global Traders Inc.', 
    contactPerson: 'Rahul Sharma', 
    email: 'rahul@globaltraders.com', 
    mobile: '+91 9876543210', 
    gstNumber: '27AADCB2230M1Z2', 
    status: 'Active',
    dealerCode: 'DLR-GLB',
  },
  { 
    id: '2', 
    loginId: 'cust2', 
    password: 'password',
    companyName: 'TechVision Industries Ltd.', 
    contactPerson: 'Sneha Patel', 
    email: 'sneha.p@techvision.in', 
    mobile: '+91 9988776655', 
    gstNumber: '29ABCDE1234F2Z5', 
    status: 'Active',
    dealerCode: 'DLR-TCV',
  },
];

export const getCustomers = (): Customer[] => {
  const saved = localStorage.getItem('customers');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return initialCustomers;
    }
  }
  return initialCustomers;
};

export const saveCustomers = (customers: Customer[]) => {
  localStorage.setItem('customers', JSON.stringify(customers));
};

export const initialCategories: Category[] = [
  { id: '1', name: 'Safety Prods', parentCategory: 'None', displayOrder: 1, status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1590597379201-9a4f4efb15ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', discount: 5 },
  { id: '2', name: 'Machinery', parentCategory: 'None', displayOrder: 2, status: 'Active', imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', discount: 10 },
  { id: '3', name: 'Components', parentCategory: 'None', displayOrder: 3, status: 'Active', discount: 0 },
  { id: '4', name: 'Hardware', parentCategory: 'None', displayOrder: 4, status: 'Active', discount: 0 },
];

export const getCategories = (): Category[] => {
  const saved = localStorage.getItem('categories');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return initialCategories;
    }
  }
  return initialCategories;
};

export const saveCategories = (categories: Category[]) => {
  localStorage.setItem('categories', JSON.stringify(categories));
};

export const initialProducts: Product[] = [
  { id: '1', productCode: 'SAF-001', name: 'Industrial Safety Helmet', category: 'Safety Prods', brand: 'SafeGuard', mrp: 1200, customerPrice: 1200, dealerPrice: 750, stock: 120, status: 'In Stock', unit: 'Pcs', imageUrl: 'https://images.unsplash.com/photo-1590597379201-9a4f4efb15ee?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3' },
  { id: '2', productCode: 'MAC-102', name: 'Heavy Duty Drilling Machine', category: 'Machinery', brand: 'ToolMaster', mrp: 55000, customerPrice: 55000, dealerPrice: 40000, stock: 5, status: 'Low Stock', unit: 'Set', imageUrl: 'https://images.unsplash.com/photo-1504148455328-c376907d081c?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3' },
];

export const getProducts = (): Product[] => {
  const saved = localStorage.getItem('products');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return initialProducts;
    }
  }
  return initialProducts;
};

export const saveProducts = (products: Product[]) => {
  localStorage.setItem('products', JSON.stringify(products));
};

export const getLoggedInCustomer = (): Customer | null => {
  const loggedInId = localStorage.getItem('loggedInCustomerId');
  if (!loggedInId) return null;
  const customers = getCustomers();
  return customers.find(c => c.id === loggedInId) || null;
};

export const initialNotifications: AppNotification[] = [];

export const getNotifications = (): AppNotification[] => {
  const saved = localStorage.getItem('notifications');
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (e) {
      return initialNotifications;
    }
  }
  return initialNotifications;
};

export const saveNotifications = (notifications: AppNotification[]) => {
  localStorage.setItem('notifications', JSON.stringify(notifications));
};
