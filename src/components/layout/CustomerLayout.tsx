import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, NavLink } from 'react-router-dom';
import { LogOut, Building2, Tags, Bell } from 'lucide-react';
import { cn } from '../../lib/utils';
import { getNotifications, getCustomers } from '../../data';
import type { AppNotification, Customer } from '../../types';

export function CustomerLayout() {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>('/logo.png');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [customer, setCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    setNotifications(getNotifications().filter(n => n.status === 'Published'));
    const loggedInId = localStorage.getItem('loggedInCustomerId');
    if (loggedInId) {
      const currentCustomer = getCustomers().find(c => c.id === loggedInId);
      if (currentCustomer) {
        setCustomer(currentCustomer);
      }
    }

    const savedLogo = localStorage.getItem('companyLogo');
    if (savedLogo) {
      setLogoSrc(savedLogo);
      setImgError(false);
    }

    const handleLogoUpdate = () => {
      const updatedLogo = localStorage.getItem('companyLogo');
      setLogoSrc(updatedLogo || '/logo.png');
      setImgError(false);
    };

    window.addEventListener('logoUpdated', handleLogoUpdate);
    return () => window.removeEventListener('logoUpdated', handleLogoUpdate);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-900">
      <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
        <div className="flex items-center gap-2">
          {!imgError ? (
            <img 
              src={logoSrc} 
              alt="Logo" 
              className="h-10 w-auto max-w-[120px] object-contain" 
              onError={() => setImgError(true)} 
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white shadow-md">
              <Building2 className="h-5 w-5" />
            </div>
          )}
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 line-clamp-1 max-w-[100px] sm:max-w-none">Balaji Industries</span>
          <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 hidden sm:inline-block">Customer Portal</span>
        </div>
        
        <div className="flex items-center gap-6">
          <nav className="hidden sm:flex gap-4">
            <NavLink
              to="/customer/categories"
              className={({ isActive }) => cn(
                "flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              )}
            >
              <Tags className="h-4 w-4" />
              Categories
            </NavLink>
          </nav>
          
          <div className="h-6 w-px bg-slate-200"></div>
          
          <div className="flex items-center gap-4">
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                title="Notifications"
              >
                <Bell className="h-5 w-5" />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2 items-center justify-center rounded-full bg-red-500 ring-2 ring-white"></span>
                )}
              </button>
              
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 origin-top-right rounded-xl bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50">
                  <div className="border-b border-slate-100 px-4 py-3 bg-slate-50 flex justify-between items-center">
                    <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                    <span className="bg-slate-200 text-slate-700 py-0.5 px-2 rounded-full text-xs font-medium">{notifications.length}</span>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length > 0 ? (
                      <div className="divide-y divide-slate-100">
                        {notifications.sort((a, b) => new Date(b.publishedAt || b.createdAt).getTime() - new Date(a.publishedAt || a.createdAt).getTime()).map((notification, idx) => (
                          <div key={`${notification.id}-${idx}`} className="px-4 py-3 hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-2 mb-1">
                              <span className={cn(
                                "inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold",
                                notification.type === 'New Product' ? 'bg-blue-100 text-blue-800' :
                                notification.type === 'Price Update' ? 'bg-orange-100 text-orange-800' :
                                'bg-slate-100 text-slate-800'
                              )}>
                                {notification.type}
                              </span>
                              <span className="text-[10px] text-slate-500">
                                {new Date(notification.publishedAt || notification.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            <p className="text-sm font-medium text-slate-900 line-clamp-1">{notification.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{notification.message}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="px-4 py-8 text-center text-sm text-slate-500">
                        No new notifications.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="text-right flex flex-col justify-center">
              {customer ? (
                <>
                  <p className="text-xs sm:text-sm font-medium text-slate-700 line-clamp-1 max-w-[120px] sm:max-w-xs">{customer.companyName}</p>
                  <p className="text-[10px] sm:text-xs text-slate-500">Dealer: {customer.dealerCode || customer.loginId}</p>
                </>
              ) : (
                <>
                  <p className="text-xs sm:text-sm font-medium text-slate-700">Loading...</p>
                  <p className="text-[10px] sm:text-xs text-slate-500">ID: ...</p>
                </>
              )}
            </div>
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>
      
      <main className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
