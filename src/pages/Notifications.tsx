import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Send, Clock, CheckCircle2 } from 'lucide-react';
import type { AppNotification } from '../types';
import { getNotifications, saveNotifications } from '../data';

export function Notifications() {
  const [notifications, setNotifications] = useState<AppNotification[]>(getNotifications());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNotification, setEditingNotification] = useState<AppNotification | null>(null);
  
  const [formData, setFormData] = useState<Partial<AppNotification>>({
    title: '',
    message: '',
    type: 'General',
    status: 'Draft',
  });

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  const handleOpenModal = (notification?: AppNotification) => {
    if (notification) {
      setEditingNotification(notification);
      setFormData(notification);
    } else {
      setEditingNotification(null);
      setFormData({
        title: '',
        message: '',
        type: 'General',
        status: 'Draft',
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingNotification) {
      setNotifications(notifications.map(n => 
        n.id === editingNotification.id ? {
          ...n,
          title: formData.title || '',
          message: formData.message || '',
          type: formData.type as any || 'General',
          status: formData.status as any || 'Draft',
          publishedAt: formData.status === 'Published' && n.status !== 'Published' ? new Date().toISOString() : n.publishedAt
        } : n
      ));
    } else {
      setNotifications([...notifications, {
        id: Math.random().toString(36).substr(2, 9),
        title: formData.title || '',
        message: formData.message || '',
        type: formData.type as any || 'General',
        status: formData.status as any || 'Draft',
        createdAt: new Date().toISOString(),
        publishedAt: formData.status === 'Published' ? new Date().toISOString() : undefined
      }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if(confirm('Are you sure you want to delete this notification?')) {
      setNotifications(notifications.filter(n => n.id !== id));
    }
  };

  const handlePublish = (id: string) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, status: 'Published', publishedAt: new Date().toISOString() } : n
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Notifications Center</h1>
          <p className="text-sm text-slate-500">Draft and publish alerts to customer dashboard.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Create Alert
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {notifications.map((notification, idx) => (
          <div key={`${notification.id}-${idx}`} className={`rounded-xl border p-5 shadow-sm transition-all ${notification.status === 'Published' ? 'border-green-200 bg-green-50/30' : 'border-slate-200 bg-white'}`}>
            <div className="flex justify-between items-start mb-3">
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                notification.type === 'New Product' ? 'bg-blue-100 text-blue-800' :
                notification.type === 'Price Update' ? 'bg-orange-100 text-orange-800' :
                'bg-slate-100 text-slate-800'
              }`}>
                {notification.type}
              </span>
              <span className={`inline-flex items-center gap-1 text-xs font-medium ${
                notification.status === 'Published' ? 'text-green-600' : 'text-slate-500'
              }`}>
                {notification.status === 'Published' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                {notification.status}
              </span>
            </div>
            
            <h3 className="font-bold text-slate-900 mb-1 line-clamp-1">{notification.title}</h3>
            <p className="text-sm text-slate-600 mb-4 line-clamp-2">{notification.message}</p>
            
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
              <div className="text-xs text-slate-500">
                {notification.publishedAt 
                  ? `Published: ${new Date(notification.publishedAt).toLocaleDateString()}` 
                  : `Created: ${new Date(notification.createdAt).toLocaleDateString()}`
                }
              </div>
              <div className="flex gap-2">
                {notification.status === 'Draft' && (
                  <button 
                    onClick={() => handlePublish(notification.id)}
                    className="p-1.5 text-green-600 hover:bg-green-50 rounded"
                    title="Publish"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
                <button 
                  onClick={() => handleOpenModal(notification)}
                  className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                  title="Edit"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDelete(notification.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {notifications.length === 0 && (
          <div className="col-span-full py-12 text-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
            <h3 className="text-lg font-medium text-slate-900 mb-1">No notifications yet</h3>
            <p className="text-sm text-slate-500">Create your first alert to notify customers.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-slate-900 mb-4">
              {editingNotification ? 'Edit Alert' : 'Create Alert'}
            </h2>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select 
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as any})}
                >
                  <option value="General">General</option>
                  <option value="New Product">New Product</option>
                  <option value="Price Update">Price Update</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input 
                  required 
                  type="text" 
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. New Summer Collection Arrived!"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                <textarea 
                  required 
                  rows={4}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.message}
                  onChange={e => setFormData({...formData, message: e.target.value})}
                  placeholder="Details about the alert..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                <select 
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value as any})}
                >
                  <option value="Draft">Draft (Save for later)</option>
                  <option value="Published">Publish Now</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 mt-6 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-md px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Save Alert
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
