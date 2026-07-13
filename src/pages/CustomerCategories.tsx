import React, { useState, useEffect } from 'react';
import { Search, Tags, Image as ImageIcon, Tag, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Category, Product, Customer } from '../types';
import { getCategories, getProducts, getLoggedInCustomer } from '../data';

export function CustomerCategories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    setCategories(getCategories());
    setProducts(getProducts());
    setCustomer(getLoggedInCustomer());
  }, []);
  
  const filteredCategories = categories.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) && c.status === 'Active'
  );

  const getCustomerPrice = (product: Product) => {
    let finalPrice = product.mrp;
    let discount = 0;

    const category = categories.find(c => c.name === product.category);
    if (category && category.discount) {
      discount = category.discount;
    }

    if (discount > 0) {
      finalPrice = Math.round(product.mrp - (product.mrp * discount / 100));
    }
    
    return finalPrice;
  };

  const filteredProducts = searchTerm.trim() ? products.filter(p => {
    return (
      (p.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
      (p.productCode?.toString() || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.category?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );
  }).map(p => ({
    ...p,
    customerPrice: getCustomerPrice(p)
  })) : [];

  const categoriesByParent = filteredCategories.reduce((acc, category) => {
    const parent = category.parentCategory || 'Main Categories';
    if (!acc[parent]) {
      acc[parent] = [];
    }
    acc[parent].push(category);
    return acc;
  }, {} as Record<string, Category[]>);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Product Categories</h1>
          <p className="text-sm text-slate-500">Browse products by category or search directly.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex gap-2">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search products or categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchTerm.trim() !== '') {
                    navigate(`/customer/products?search=${encodeURIComponent(searchTerm.trim())}`);
                  }
                }}
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <button 
              onClick={() => {
                if (searchTerm.trim() !== '') {
                  navigate(`/customer/products?search=${encodeURIComponent(searchTerm.trim())}`);
                }
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
            >
              View All Results
            </button>
          </div>
        </div>
        
        <div className="p-6 space-y-10">
          {(Object.entries(categoriesByParent) as [string, Category[]][]).map(([parentName, cats], idx) => (
            <div key={`cat-${idx}`} className="space-y-4">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                <h2 className="text-xl font-bold text-slate-800">{parentName !== 'None' ? parentName : 'Main Categories'}</h2>
                <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {cats.length}
                </span>
              </div>
              <div className="flex flex-col space-y-3">
                {cats.map((category, cIdx) => (
                  <div key={`${category.id}-${cIdx}`} onClick={() => navigate(`/customer/products?category=${encodeURIComponent(category.name)}`)} className="group cursor-pointer flex items-center p-3 rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-blue-300 gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 overflow-hidden group-hover:scale-105 transition-transform">
                      {category.imageUrl ? (
                        <img src={category.imageUrl} alt={category.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <Tags className="h-6 w-6 text-blue-300" />
                      )}
                    </div>
                    <div className="flex flex-col flex-1 text-left">
                      <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors line-clamp-1">{category.name}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {filteredProducts.length > 0 && (
            <div className="space-y-4 pt-4 border-t border-slate-200 mt-8">
              <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
                <h2 className="text-xl font-bold text-slate-800">Matching Products</h2>
                <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  {filteredProducts.length}
                </span>
              </div>
              <div className="flex flex-col space-y-3">
                {filteredProducts.slice(0, 12).map((product, pIdx) => (
                  <div key={`prod-${product.id}-${pIdx}`} onClick={() => navigate(`/customer/products?search=${encodeURIComponent(product.name)}`)} className="group cursor-pointer flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md hover:border-blue-200 relative p-3 gap-4">
                    {product.status === 'Out of Stock' && (
                      <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="rounded-full bg-slate-900 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg">Out of Stock</span>
                      </div>
                    )}
                    
                    <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden group-hover:bg-blue-50/50 transition-colors relative">
                      {product.imageUrl ? (
                        <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-slate-300 group-hover:text-blue-200 transition-colors" />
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
              {filteredProducts.length > 12 && (
                <div className="text-center mt-4">
                  <button 
                    onClick={() => navigate(`/customer/products?search=${encodeURIComponent(searchTerm.trim())}`)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    View all {filteredProducts.length} matching products
                  </button>
                </div>
              )}
            </div>
          )}
          
          {filteredCategories.length === 0 && filteredProducts.length === 0 && (
            <div className="py-12 text-center text-slate-500">
              No categories or products found matching your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
