import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, MoreHorizontal, Edit, Trash2, X, Tags, Download, Upload } from 'lucide-react';
import type { Category } from '../types';
import { getCategories, saveCategories } from '../data';
import * as XLSX from 'xlsx';

export function Categories() {
  const [categories, setCategories] = useState<Category[]>(getCategories());
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState<Partial<Category>>({
    status: 'Active',
    displayOrder: categories.length + 1,
    discount: 0
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveCategories(categories);
  }, [categories]);

  const handleExport = () => {
    const ws = XLSX.utils.json_to_sheet(categories.map(c => ({
      ID: c.id,
      'Name': c.name,
      'Parent Category': c.parentCategory,
      'Display Order': c.displayOrder,
      'Discount (%)': c.discount || 0,
      'Status': c.status,
      'Image URL': c.imageUrl || ''
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Categories");
    XLSX.writeFile(wb, "Categories.xlsx");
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
      
      const importedCategories = data.map((row: any) => {
        return {
          id: row['ID'] || Math.random().toString(36).substr(2, 9),
          name: row['Name'] || '',
          parentCategory: row['Parent Category'] || 'None',
          displayOrder: Number(row['Display Order']) || 1,
          discount: Number(row['Discount (%)']) || 0,
          status: (row['Status'] as any) || 'Active',
          imageUrl: row['Image URL'] || '',
        };
      });

      // Update existing categories or add new ones
      const newCategoriesList = [...categories];
      importedCategories.forEach(ic => {
        const index = newCategoriesList.findIndex(c => c.id === ic.id || c.name.toLowerCase() === ic.name.toLowerCase());
        if (index !== -1) {
          newCategoriesList[index] = { ...newCategoriesList[index], ...ic };
        } else {
          newCategoriesList.push(ic as Category);
        }
      });
      setCategories(newCategoriesList);
      if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsBinaryString(file);
  };

  const handleDelete = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      const updatedCategories = categories.map(c => 
        c.id === editingCategory.id ? {
          ...c,
          name: newCategory.name || c.name,
          parentCategory: newCategory.parentCategory || c.parentCategory,
          displayOrder: Number(newCategory.displayOrder) || c.displayOrder,
          status: newCategory.status as any || c.status,
          imageUrl: newCategory.imageUrl || c.imageUrl,
          discount: Number(newCategory.discount) || c.discount || 0,
        } : c
      );
      setCategories(updatedCategories);
    } else {
      const category: Category = {
        id: Math.random().toString(36).substr(2, 9),
        name: newCategory.name || '',
        parentCategory: newCategory.parentCategory || 'None',
        displayOrder: Number(newCategory.displayOrder) || 1,
        status: newCategory.status as any || 'Active',
        imageUrl: newCategory.imageUrl || '',
        discount: Number(newCategory.discount) || 0,
      };
      setCategories([...categories, category]);
    }
    setIsAddModalOpen(false);
    setEditingCategory(null);
    setNewCategory({ status: 'Active', displayOrder: categories.length + (editingCategory ? 1 : 2), discount: 0 });
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Categories</h1>
          <p className="text-sm text-slate-500">Manage product categories and sub-categories.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex gap-2">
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
              setEditingCategory(null);
              setNewCategory({ status: 'Active', displayOrder: categories.length + 1, discount: 0 });
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add Category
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
                placeholder="Search categories..."
                className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Category Name</th>
                <th className="px-6 py-4">Parent Category</th>
                <th className="px-6 py-4 text-center">Display Order</th>
                <th className="px-6 py-4 text-center">Discount (%)</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No categories found. Add a new category to get started.
                  </td>
                </tr>
              ) : categories.map((category, idx) => (
                <tr key={`${category.id}-${idx}`} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-indigo-50 text-indigo-600 overflow-hidden">
                        {category.imageUrl ? (
                          <img src={category.imageUrl} alt={category.name} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          <Tags className="h-4 w-4" />
                        )}
                      </div>
                      <div className="font-medium text-slate-900">{category.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                      {category.parentCategory}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center font-mono text-slate-700">{category.displayOrder}</td>
                  <td className="px-6 py-4 text-center font-medium text-green-600">{category.discount || 0}%</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1 ring-inset ${
                      category.status === 'Active' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      'bg-slate-100 text-slate-700 ring-slate-500/20'
                    }`}>
                      {category.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => {
                          setEditingCategory(category);
                          setNewCategory({
                            name: category.name,
                            parentCategory: category.parentCategory,
                            displayOrder: category.displayOrder,
                            status: category.status,
                            imageUrl: category.imageUrl,
                            discount: category.discount || 0
                          });
                          setIsAddModalOpen(true);
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(category.id)}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">{categories.length > 0 ? 1 : 0}</span> to <span className="font-medium text-slate-900">{categories.length}</span> of <span className="font-medium text-slate-900">{categories.length}</span> results</p>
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
              <h2 className="text-xl font-bold text-slate-900">{editingCategory ? 'Edit Category' : 'Add New Category'}</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category Name</label>
                <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newCategory.name || ''} onChange={e => setNewCategory({...newCategory, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Parent Category</label>
                  <input type="text" placeholder="Leave empty for root category" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newCategory.parentCategory || ''} onChange={e => setNewCategory({...newCategory, parentCategory: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Image (Upload)</label>
                  <input type="file" accept="image/*" className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-blue-50 file:px-4 file:py-1 file:text-sm file:font-semibold file:text-blue-700 hover:file:bg-blue-100" onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setNewCategory({...newCategory, imageUrl: reader.result as string});
                      };
                      reader.readAsDataURL(file);
                    }
                  }} />
                  {newCategory.imageUrl && (
                    <div className="mt-2 h-16 w-16 overflow-hidden rounded-md border border-slate-200">
                      <img src={newCategory.imageUrl} alt="Preview" className="h-full w-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Display Order</label>
                  <input required type="number" min="1" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newCategory.displayOrder || ''} onChange={e => setNewCategory({...newCategory, displayOrder: Number(e.target.value)})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                  <select className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newCategory.status} onChange={e => setNewCategory({...newCategory, status: e.target.value as any})}>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Default Discount (%)</label>
                <input type="number" min="0" max="100" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={newCategory.discount || ''} onChange={e => setNewCategory({...newCategory, discount: Number(e.target.value)})} />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Category</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
