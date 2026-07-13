import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, FileText, Image as ImageIcon, Download, Tag, Bell, ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import type { Product, Customer, Category } from '../types';
import { getLoggedInCustomer, getCategories, getProducts } from '../data';

export function CustomerProducts() {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const selectedCategoryName = queryParams.get('category');
  const initialSearch = queryParams.get('search') || '';

  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    setCustomer(getLoggedInCustomer());
    setCategories(getCategories());
    setProducts(getProducts());
  }, []);
  
  const getCustomerPrice = (product: Product) => {
    let finalPrice = product.mrp;
    let discount = 0;

    // Check category default discount
    const category = categories.find(c => c.name === product.category);
    if (category && category.discount) {
      discount = category.discount;
    }

    if (discount > 0) {
      finalPrice = Math.round(product.mrp - (product.mrp * discount / 100));
    }
    
    return finalPrice;
  };
  
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const isProductNew = (product: Product) => {
    return product.createdAt && new Date(product.createdAt) >= sevenDaysAgo;
  };

  const newProductsCount = products.filter(isProductNew).length;

  const filteredProducts = products.filter(p => {
    if (selectedCategoryName && p.category !== selectedCategoryName) return false;
    
    return (
      (p.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
      (p.productCode?.toString() || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.category?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }).map(p => ({
    ...p,
    customerPrice: getCustomerPrice(p)
  }));

  type CustomerProduct = Product & { customerPrice: number };
  const productsByCategory = filteredProducts.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = [];
    }
    acc[product.category].push(product);
    return acc;
  }, {} as Record<string, CustomerProduct[]>);

  return (
    <div className="space-y-6">
      {selectedCategoryName && (
        <button onClick={() => navigate('/customer/categories')} className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700">
          <ArrowLeft className="h-4 w-4" /> Back to Categories
        </button>
      )}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {selectedCategoryName ? selectedCategoryName : 'Product Catalog & Rates'}
          </h1>
          <p className="text-sm text-slate-500">View latest products, prices, and download catalogs.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Product Name, Code, or Category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
        
        <div className="p-6 space-y-12">
          {(Object.entries(productsByCategory) as [string, CustomerProduct[]][]).map(([categoryName, categoryProducts], idx) => (
            <div key={idx} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                <h2 className="text-xl font-bold text-slate-800">{categoryName}</h2>
                <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {categoryProducts.length}
                </span>
              </div>
              <div className="flex flex-col space-y-3">
                {categoryProducts.map((product, pIdx) => (
                  <div key={`${product.id}-${pIdx}`} className="group flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-blue-200 relative p-3 gap-4">
                    
                    {product.status === 'Out of Stock' && (
                      <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-lg">Out of Stock</span>
                      </div>
                    )}
                    
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden group-hover:bg-blue-50/50 transition-colors relative">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-slate-300 group-hover:text-blue-200 transition-colors" />
                      )}
                      {isProductNew(product) && (
                        <div className="absolute top-0 right-0">
                          <span className="inline-flex items-center rounded-bl-lg bg-blue-600 px-1.5 py-0.5 text-[8px] font-bold text-white shadow-sm">
                            NEW
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-1 flex-col justify-center min-w-0 text-left">
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-tight group-hover:text-blue-700 transition-colors mb-1">{product.name}</h3>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">₹{product.customerPrice.toLocaleString()}</span>
                        {product.mrp > product.customerPrice && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-slate-400 line-through">MRP: ₹{product.mrp.toLocaleString()}</span>
                            <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded">
                              {Math.round(((product.mrp - product.customerPrice) / product.mrp) * 100)}% OFF
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          
          {filteredProducts.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No products found matching your search.
            </div>
          )}
        </div>
        
        <div className="border-t border-slate-200 px-6 py-4 flex justify-between items-center bg-slate-50 rounded-b-xl">
           <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">{filteredProducts.length}</span> products</p>
        </div>
      </div>
    </div>
  );
}
