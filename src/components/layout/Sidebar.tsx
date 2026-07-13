import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Tags, 
  Users, 
  FileText, 
  ShoppingCart, 
  Archive, 
  BarChart3, 
  ShieldCheck, 
  Settings,
  LogOut,
  Bell
} from 'lucide-react';
import { cn } from '../../lib/utils';

const navItems = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { name: 'Products', path: '/admin/products', icon: Package },
  { name: 'Categories', path: '/admin/categories', icon: Tags },
  { name: 'Customers', path: '/admin/customers', icon: Users },
  { name: 'Notifications', path: '/admin/notifications', icon: Bell },
  { name: 'Settings', path: '/admin/settings', icon: Settings },
];

export function Sidebar() {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [logoSrc, setLogoSrc] = useState<string>('/logo.png');

  React.useEffect(() => {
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
    <div className="flex h-full w-64 flex-col bg-slate-900 text-white shadow-xl transition-all duration-300">
      <div className="flex h-16 items-center justify-center border-b border-slate-800 px-6">
        <div className="flex items-center gap-2">
          {!imgError ? (
            <img 
              src={logoSrc} 
              alt="Logo" 
              className="h-10 w-auto max-w-[120px] rounded-md object-contain bg-white/10 p-1" 
              onError={() => setImgError(true)} 
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 font-bold text-white shadow-lg shadow-blue-500/20">
              BI
            </div>
          )}
          <span className="text-lg font-bold tracking-tight text-white">Balaji Industries</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200 group relative",
                  isActive
                    ? "bg-blue-600/10 text-blue-400"
                    : "text-slate-400 hover:bg-slate-800 hover:text-slate-50"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <div className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-md bg-blue-500" />
                  )}
                  <item.icon className={cn("h-5 w-5 transition-colors", isActive ? "text-blue-500" : "text-slate-500 group-hover:text-slate-300")} />
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-800 p-4">
        <button
          onClick={() => navigate('/login')}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-5 w-5 text-slate-500" />
          Logout
        </button>
      </div>
    </div>
  );
}
