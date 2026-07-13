import React from 'react';
import { 
  Users, 
  Package, 
  ShoppingCart, 
  IndianRupee,
  ArrowUpRight,
  ArrowDownRight,
  Clock
} from 'lucide-react';

const statCards = [
  { 
    title: 'Total Customers', 
    value: '0', 
    icon: Users, 
    trend: '0.0%', 
    trendUp: false,
    color: 'bg-purple-100 text-purple-600'
  },
  { 
    title: 'Total Products', 
    value: '0', 
    icon: Package, 
    trend: '0.0%', 
    trendUp: true,
    color: 'bg-orange-100 text-orange-600'
  },
];

export function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Overview of Balaji Industries performance.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <button className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
            Download Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {statCards.map((stat, idx) => (
          <div key={idx} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">{stat.title}</p>
                <p className="mt-2 text-3xl font-bold text-slate-900">{stat.value}</p>
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-full ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className={`flex items-center text-sm font-medium ${stat.trendUp ? 'text-emerald-600' : 'text-rose-600'}`}>
                {stat.trendUp ? <ArrowUpRight className="h-4 w-4 mr-1" /> : <ArrowDownRight className="h-4 w-4 mr-1" />}
                {stat.trend}
              </span>
              <span className="text-sm text-slate-500">vs last month</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
