import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Filter, MoreHorizontal, Edit, Trash2, X, Download, Upload } from 'lucide-react';
import type { Product, Category } from '../types';
import { getCategories, getProducts, saveProducts } from '../data';
import * as XLSX from 'xlsx';

export function Products() {
  const [products, setProducts] = useState<Product[]>(getProducts());
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newProduct, setNewProduct] = useState<Partial<Product>>({
    status: 'In Stock',
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCategories(getCategories());
  }, []);

  useEffect(() => {
    saveProducts(products);
  }, [products]);

  const getBaseCustomerPrice = (mrp: number, categoryName: string) => {
    const category = categories.find(c => c.name === categoryName);
    if (category && category.discount && category.discount > 0) {
      return Math.round(mrp - (mrp * category.discount / 100));
    }
    return mrp;
  };

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{
      ID: '',
      'Product Code': 'EXAMPLE-001',
      'Name': 'Example Product',
      'Category': 'Safety Prods',
      'Brand': 'ExampleBrand',
      'MRP': 1000,
      'Stock': 50,
      'Unit': 'Pcs',
      'Status': 'In Stock',
      'Image URL': 'https://example.com/image.jpg'
    }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "Products_Template.xlsx");
  };

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(products.map(p => ({
      ID: p.id,
      'Product Code': p.productCode,
      'Name': p.name,
      'Category': p.category,
      'Brand': p.brand,
      'MRP': p.mrp,
      'Stock': p.stock,
      'Unit': p.unit,
      'Status': p.status,
      'Image URL': p.imageUrl || ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Products");
    XLSX.writeFile(wb, "Products.xlsx");
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      const data = XLSX.utils.sheet_to_json(ws);
      
      const importedProducts = data.map((row: any) => {
        const mrp = Number(row['MRP']) || 0;
        const category = row['Category'] || '';
        return {
          id: row['ID'] || Math.random().toString(36).substr(2, 9),
          productCode: row['Product Code'] || '',
          name: row['Name'] || '',
          category: category,
          brand: row['Brand'] || '',
          mrp: mrp,
          customerPrice: getBaseCustomerPrice(mrp, category),
          stock: Number(row['Stock']) || 0,
          unit: row['Unit'] || 'Pcs',
          status: (row['Status'] as any) || 'In Stock',
          imageUrl: row['Image URL'] || '',
        };
      });

      // Update existing products or add new ones
      const newProductsList = [...products];
      importedProducts.forEach(ip => {
        const index = newProductsList.findIndex(p => p.id === ip.id || p.productCode === ip.productCode);
        if (index !== -1) {
          newProductsList[index] = { ...newProductsList[index], ...ip };
        } else {
          newProductsList.push(ip as Product);
        }
      });
      setProducts(newProductsList);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  const handleDelete = (id: string) => {
    setProducts(products.filter(p => p.id !== id));
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const mrp = Number(newProduct.mrp) || 0;
    
    if (editingProduct) {
      const updatedProducts = products.map(p => 
        p.id === editingProduct.id ? {
          ...p,
          productCode: newProduct.productCode || p.productCode,
          name: newProduct.name || p.name,
          category: newProduct.category || p.category,
          brand: newProduct.brand || p.brand,
          mrp: mrp,
          customerPrice: getBaseCustomerPrice(mrp, newProduct.category || p.category),
          stock: Number(newProduct.stock) || p.stock,
          unit: newProduct.unit || p.unit,
          status: newProduct.status as any || p.status,
          imageUrl: newProduct.imageUrl || p.imageUrl,
        } : p
      );
      setProducts(updatedProducts);
    } else {
      const product: Product = {
        id: Math.random().toString(36).substr(2, 9),
        productCode: newProduct.productCode || '',
        name: newProduct.name || '',
        category: newProduct.category || '',
        brand: newProduct.brand || '',
        mrp: mrp,
        customerPrice: getBaseCustomerPrice(mrp, newProduct.category || ''),
        stock: Number(newProduct.stock) || 0,
        unit: newProduct.unit || 'Pcs',
        status: newProduct.status as any || 'In Stock',
        imageUrl: newProduct.imageUrl || '',
        createdAt: new Date().toISOString(),
      };
      setProducts([...products, product]);
    }
    setIsAddModalOpen(false);
    setEditingProduct(null);
    setNewProduct({ status: 'In Stock' });
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">Manage your product catalog, pricing, and stock.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
          >
            <Download className="h-4 w-4" />
            Template
          </button>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
          >
            <Download className="h-4 w-4" />
            Export
          </button>
          <input 
            type="file" 
            accept=".xlsx, .xls" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImport}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
          >
            <Upload className="h-4 w-4" />
            Import
          </button>
          <button 
            onClick={() => {
              setEditingProduct(null);
              setNewProduct({ status: 'In Stock' });
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <button className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <Filter className="h-4 w-4 text-slate-500" />
              Filter
            </button>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Product Info</th>
                <th className="px-6 py-4">Code</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Cust. Price</th>
                <th className="px-6 py-4">Stock</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No products found. Add a new product to get started.
                  </td>
                </tr>
              ) : products.map((product, idx) => (
                <tr key={`${product.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 shrink-0 rounded-md bg-slate-100 flex items-center justify-center text-slate-400 overflow-hidden">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <span className="text-[10px] font-medium">IMG</span>
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-slate-900">{product.name}</div>
                        {product.brand && <div className="text-xs text-slate-500">{product.brand}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-600">{product.productCode}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-900">₹{product.customerPrice?.toLocaleString() || 0} <span className="text-xs text-slate-500 font-normal">/{product.unit}</span></td>
                  <td className="px-6 py-4">{product.stock}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                      product.status === 'In Stock' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      product.status === 'Low Stock' ? 'bg-orange-50 text-orange-700 ring-orange-600/20' :
                      'bg-rose-50 text-rose-700 ring-rose-600/20'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => {
                          setEditingProduct(product);
                          setNewProduct({
                            productCode: product.productCode,
                            name: product.name,
                            category: product.category,
                            brand: product.brand,
                            mrp: product.mrp,
                            stock: product.stock,
                            unit: product.unit,
                            status: product.status,
                            imageUrl: product.imageUrl
                          });
                          setIsAddModalOpen(true);
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(product.id)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <button className="rounded p-1 text-slate-400 hover:bg-slate-100 transition-colors">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">{products.length > 0 ? 1 : 0}</span> to <span className="font-medium text-slate-900">{products.length}</span> of <span className="font-medium text-slate-900">{products.length}</span> results</p>
          <div className="flex gap-2">
            <button className="rounded-md border border-slate-200 px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
            <button className="rounded-md border border-slate-200 px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50" disabled>Next</button>
          </div>
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProduct} className="space-y-4 max-h-[70vh] overflow-y-auto px-1 py-1 custom-scrollbar">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.name || ''} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product Code</label>
                  <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.productCode || ''} onChange={e => setNewProduct({...newProduct, productCode: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand</label>
                  <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.brand || ''} onChange={e => setNewProduct({...newProduct, brand: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <select required className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.category || ''} onChange={e => setNewProduct({...newProduct, category: e.target.value})}>
                    <option value="">Select Category</option>
                    {categories.map((c, idx) => (
                      <option key={`${c.id}-${idx}`} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">MRP (₹)</label>
                  <input required type="number" min="0" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.mrp || ''} onChange={e => setNewProduct({...newProduct, mrp: Number(e.target.value)})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Cust. Price (₹) - Auto Calculated</label>
                  <input type="number" disabled className="w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500" value={getBaseCustomerPrice(Number(newProduct.mrp) || 0, newProduct.category || '')} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
                  <input required type="text" placeholder="e.g. Pcs" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.unit || ''} onChange={e => setNewProduct({...newProduct, unit: e.target.value})} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
                  <input required type="number" min="0" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newProduct.stock || ''} onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Image (Upload)</label>
                  <input type="file" accept="image/*" className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-1 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100" onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setNewProduct({...newProduct, imageUrl: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                  {newProduct.imageUrl && (
                    <div className="mt-2 h-16 w-16 overflow-hidden rounded-md border border-slate-200">
                      <img src={newProduct.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Product</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
