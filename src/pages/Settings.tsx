import React, { useState, useEffect } from 'react';
import { Upload, Save, AlertCircle, Building2 } from 'lucide-react';

export function Settings() {
  const [logo, setLogo] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const savedLogo = localStorage.getItem('companyLogo');
    if (savedLogo) {
      setPreviewUrl(savedLogo);
    } else {
      setPreviewUrl('/logo.png');
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewUrl(base64String);
        setLogo(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (logo) {
      localStorage.setItem('companyLogo', logo);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
      // Dispatch a custom event to notify other components to update their logos
      window.dispatchEvent(new Event('logoUpdated'));
    }
  };

  const handleRemove = () => {
    localStorage.removeItem('companyLogo');
    setLogo(null);
    setPreviewUrl('/logo.png');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
    window.dispatchEvent(new Event('logoUpdated'));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500">Manage your application settings and branding.</p>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
          <Building2 className="h-5 w-5 text-blue-600" />
          Company Branding
        </h2>

        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Company Logo</label>
            <p className="text-xs text-slate-500 mb-4">Upload a logo to display in the header and login screen. (Max 2MB)</p>
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="h-32 w-32 shrink-0 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden p-2 relative group">
                {previewUrl ? (
                  <img src={previewUrl} alt="Logo preview" className="max-h-full max-w-full object-contain" />
                ) : (
                  <Building2 className="h-8 w-8 text-slate-300" />
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-xs font-medium text-white">Preview</span>
                </div>
              </div>

              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>Upload New Logo</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                  <button 
                    type="button"
                    onClick={handleRemove}
                    className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  >
                    Remove Logo
                  </button>
                </div>
                {success && (
                  <div className="flex items-center gap-2 text-sm text-emerald-600 bg-emerald-50 px-3 py-2 rounded-md border border-emerald-100">
                    <AlertCircle className="h-4 w-4" />
                    <span>Settings saved successfully! You may need to refresh the page to see changes everywhere.</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex justify-end">
            <button
              onClick={handleSave}
              disabled={!logo}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Save className="h-4 w-4" />
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
