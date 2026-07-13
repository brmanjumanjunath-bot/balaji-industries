import React, { useState, useEffect, useRef } from 'react';
import { Plus, Search, Mail, Phone, Edit, Trash2, X, Download, Upload, FileSpreadsheet, User } from 'lucide-react';
import type { Customer } from '../types';
import { getCustomers, saveCustomers } from '../data';
import * as XLSX from 'xlsx';

export function Customers() {
  const [customers, setCustomers] = useState<Customer[]>(getCustomers());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [viewingCustomer, setViewingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<Partial<Customer>>({ status: 'Active' });
  const [searchTerm, setSearchTerm] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

  useEffect(() => {
    saveCustomers(customers);
  }, [customers]);

  const handleDeleteClick = (id: string) => {
    setCustomerToDelete(id);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    if (customerToDelete) {
      setCustomers(customers.filter(c => c.id !== customerToDelete));
      setIsDeleteModalOpen(false);
      setCustomerToDelete(null);
    }
  };

  const cancelDelete = () => {
    setIsDeleteModalOpen(false);
    setCustomerToDelete(null);
  };

  const handleExportCustomers = () => {
    const exportData = customers.map(c => ({
      'Dealer Code': c.dealerCode || '',
      'Company Name': c.companyName,
      'Contact Person': c.contactPerson,
      'Email': c.email,
      'Mobile': c.mobile,
      'GST Number': c.gstNumber,
      'Status': c.status,
      'Login ID': c.loginId
    }));
    
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Customers");
    XLSX.writeFile(wb, "customers_list.xlsx");
  };

  const handleDownloadTemplate = () => {
    const templateData = [{
      'Dealer Code': 'DLR001',
      'Company Name': 'Sample Corp',
      'Contact Person': 'John Doe',
      'Email': 'john@example.com',
      'Mobile': '9876543210',
      'GST Number': '22AAAAA0000A1Z5',
      'Status': 'Active'
    }];
    
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, "customer_bulk_template.xlsx");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);
        
        const newCustomers: Customer[] = data.map((row: any) => ({
          id: Math.random().toString(36).substr(2, 9),
          loginId: String(row['Mobile'] || ''),
          dealerCode: row['Dealer Code'] || '',
          password: 'password123',
          companyName: row['Company Name'] || '',
          contactPerson: row['Contact Person'] || '',
          email: row['Email'] || '',
          mobile: String(row['Mobile'] || ''),
          gstNumber: row['GST Number'] || '',
          status: row['Status'] === 'Inactive' ? 'Inactive' : 'Active',
        }));

        setCustomers(prev => [...prev, ...newCustomers]);
        alert(`Successfully imported ${newCustomers.length} customers.`);
      } catch (error) {
        console.error("Error parsing Excel:", error);
        alert("Failed to parse Excel file. Please use the provided template.");
      }
      
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleOpenModal = (customer?: Customer) => {
    if (customer) {
      setEditingCustomer(customer);
      setFormData(customer);
    } else {
      setEditingCustomer(null);
      setFormData({ status: 'Active' });
    }
    setIsModalOpen(true);
  };

  const handleSaveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCustomer) {
      setCustomers(customers.map(c => c.id === editingCustomer.id ? {
        ...c,
        ...formData,
        loginId: formData.mobile || c.loginId,
        dealerCode: formData.dealerCode || '',
        companyName: formData.companyName || '',
        contactPerson: formData.contactPerson || '',
        email: formData.email || '',
        mobile: formData.mobile || '',
        gstNumber: formData.gstNumber || '',
        status: formData.status as 'Active' | 'Inactive' || 'Active',
      } : c));
    } else {
      const customer: Customer = {
        id: Math.random().toString(36).substr(2, 9),
        loginId: formData.mobile || '',
        dealerCode: formData.dealerCode || '',
        password: formData.password || 'password123',
        companyName: formData.companyName || '',
        contactPerson: formData.contactPerson || '',
        email: formData.email || '',
        mobile: formData.mobile || '',
        gstNumber: formData.gstNumber || '',
        status: formData.status as 'Active' | 'Inactive' || 'Active',
      };
      setCustomers([...customers, customer]);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Customers</h1>
          <p className="text-sm text-slate-500">Manage client details, GST info, and contact persons.</p>
        </div>
        <div className="mt-4 sm:mt-0 flex flex-wrap items-center gap-3">
          <button 
            onClick={handleExportCustomers}
            className="flex items-center gap-2 rounded-md bg-white border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Download className="h-4 w-4" />
            Export List
          </button>
          
          <input
            type="file"
            accept=".xlsx, .xls"
            className="hidden"
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 rounded-md bg-white border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Upload className="h-4 w-4" />
            Bulk Upload
          </button>

          <button 
            onClick={handleDownloadTemplate}
            className="flex items-center gap-2 rounded-md bg-white border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Template
          </button>

          <button 
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add Customer
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-4">
          <div className="relative w-full sm:max-w-md">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company name, contact, or GST..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>
        
        {customers.filter(c => 
          c.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
          c.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.gstNumber.toLowerCase().includes(searchTerm.toLowerCase())
        ).length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            No customers found. Add a new customer to get started.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 p-6">
            {customers.filter(c => 
              c.companyName.toLowerCase().includes(searchTerm.toLowerCase()) || 
              c.contactPerson.toLowerCase().includes(searchTerm.toLowerCase()) ||
              c.gstNumber.toLowerCase().includes(searchTerm.toLowerCase())
            ).map((customer, idx) => (
              <div key={`${customer.id}-${idx}`} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md hover:border-blue-200 group relative">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg">{customer.companyName}</h3>
                    <p className="text-sm text-slate-500 flex items-center gap-1 mt-1">
                      <span className="font-medium text-slate-700">{customer.contactPerson}</span>
                      {customer.dealerCode && <span className="text-slate-400">| Dealer: {customer.dealerCode}</span>}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(customer)}
                      className="text-slate-400 hover:text-blue-600 p-1"
                      title="Edit"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(customer.id)}
                      className="text-slate-400 hover:text-rose-600 p-1"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                
                <div className="space-y-3 mt-4 text-sm text-slate-600">
                  <div className="flex items-center gap-3">
                    <Mail className="h-4 w-4 text-slate-400" />
                    <a href={`mailto:${customer.email}`} className="hover:text-blue-600 transition-colors">{customer.email}</a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-slate-400" />
                    <a href={`tel:${customer.mobile}`} className="hover:text-blue-600 transition-colors">{customer.mobile}</a>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 flex items-center justify-center text-[10px] font-bold bg-slate-100 text-slate-500 rounded">GST</div>
                    <span className="font-mono text-slate-700">{customer.gstNumber}</span>
                  </div>
                </div>

                <div className="mt-6 flex gap-2">
                  <button 
                    onClick={() => {
                      setViewingCustomer(customer);
                      setIsViewModalOpen(true);
                    }}
                    className="w-full rounded-md border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    View Profile
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex items-center justify-between border-t border-slate-200 px-6 py-4">
          <p className="text-sm text-slate-500">Showing <span className="font-medium text-slate-900">{customers.length > 0 ? 1 : 0}</span> to <span className="font-medium text-slate-900">{customers.length}</span> of <span className="font-medium text-slate-900">{customers.length}</span> customers</p>
          <div className="flex gap-2">
            <button className="rounded-md border border-slate-200 px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50" disabled>Previous</button>
            <button className="rounded-md border border-slate-200 px-3 py-1 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50" disabled>Next</button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCustomer} className="space-y-4 max-h-[70vh] overflow-y-auto px-1 py-1 custom-scrollbar">
              {!editingCustomer && (
                <div className="pb-2 border-b border-slate-100">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <input required type="password" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.password || ''} onChange={e => setFormData({...formData, password: e.target.value})} />
                  <p className="text-xs text-slate-500 mt-1">Login ID will be automatically set to the mobile number.</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                  <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.companyName || ''} onChange={e => setFormData({...formData, companyName: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Dealer Code</label>
                  <input type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.dealerCode || ''} onChange={e => setFormData({...formData, dealerCode: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Person</label>
                <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.contactPerson || ''} onChange={e => setFormData({...formData, contactPerson: e.target.value})} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input required type="email" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Mobile</label>
                  <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.mobile || ''} onChange={e => setFormData({...formData, mobile: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">GST Number</label>
                <input required type="text" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500" value={formData.gstNumber || ''} onChange={e => setFormData({...formData, gstNumber: e.target.value})} />
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancel</button>
                <button type="submit" className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && viewingCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">Customer Profile</h2>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-2xl">
                  {viewingCustomer.companyName.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">{viewingCustomer.companyName}</h3>
                  <p className="text-sm text-slate-500">{viewingCustomer.contactPerson}</p>
                  {viewingCustomer.dealerCode && <p className="text-xs font-medium text-blue-600 mt-1 bg-blue-50 px-2 py-0.5 rounded-full inline-block">Dealer: {viewingCustomer.dealerCode}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">Login ID / Mobile</p>
                  <p className="text-sm font-medium text-slate-900">{viewingCustomer.loginId}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">Status</p>
                  <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                    viewingCustomer.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {viewingCustomer.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">Email Address</p>
                  <p className="text-sm font-medium text-slate-900 break-all">{viewingCustomer.email}</p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-1">GST Number</p>
                  <p className="text-sm font-medium text-slate-900 font-mono">{viewingCustomer.gstNumber}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 flex justify-end gap-3">
              <button 
                onClick={() => {
                  setIsViewModalOpen(false);
                  handleOpenModal(viewingCustomer);
                }} 
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Edit Details
              </button>
              <button onClick={() => setIsViewModalOpen(false)} className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 mb-4">
              <Trash2 className="h-6 w-6 text-rose-600" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">Delete Customer</h3>
            <p className="text-sm text-slate-500 mb-6">Are you sure you want to delete this customer? This action cannot be undone.</p>
            <div className="flex justify-center gap-3">
              <button 
                onClick={cancelDelete}
                className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="rounded-md bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
