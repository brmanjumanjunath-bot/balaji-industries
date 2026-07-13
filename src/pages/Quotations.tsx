import React, { useState } from 'react';
import { Plus, Search, FileText, Download, Share2, Printer } from 'lucide-react';
import type { Quotation } from '../types';

export function Quotations() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Quotations</h1>
          <p className="text-sm text-slate-500">Create, manage, and share pricing quotes with customers.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            <Plus className="h-4 w-4" />
            Create Quotation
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
                placeholder="Search quotations..."
                className="h-9 w-full rounded-md border border-slate-200 bg-white pl-9 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Quote No.</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Total Value</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {quotations.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-500">
                    No quotations found. Create a new quotation to get started.
                  </td>
                </tr>
              ) : quotations.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-slate-900 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-500" />
                    {q.id}
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">{q.customerName}</td>
                  <td className="px-6 py-4">{q.date}</td>
                  <td className="px-6 py-4 font-bold text-slate-900">₹{q.total.toLocaleString()}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                      q.status === 'Accepted' ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' :
                      q.status === 'Sent' ? 'bg-blue-50 text-blue-700 ring-blue-600/20' :
                      q.status === 'Rejected' ? 'bg-rose-50 text-rose-700 ring-rose-600/20' :
                      'bg-slate-100 text-slate-700 ring-slate-500/20'
                    }`}>
                      {q.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors" title="Download PDF">
                        <Download className="h-4 w-4" />
                      </button>
                      <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-green-600 transition-colors" title="Share via WhatsApp">
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors" title="Print">
                        <Printer className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
