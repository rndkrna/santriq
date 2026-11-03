import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Notifikasi } from '../types/database.types';
import { supabase } from '../services/supabaseClient';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: Notifikasi[];
  unreadCount: number;
  isLoading: boolean;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notifikasi[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('notifikasi')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        console.error('Error fetching notifications:', error);
        return;
      }

      const fetched = (data as Notifikasi[]) || [];
      const role = user.role || 'wali_santri';

      const filtered = fetched.filter((n) => {
        const targetUserId = n.user_id;
        const roleTarget = n.role_target;

        const matchUser = targetUserId === user.id;
        const matchRole =
          !targetUserId &&
          (roleTarget === role || (role === 'super_admin' && roleTarget === 'admin'));
        const matchAll = !targetUserId && (!roleTarget || roleTarget === 'semua');

        return matchUser || matchRole || matchAll;
      });

      setNotifications(filtered);
      setUnreadCount(filtered.filter((n) => !n.is_read).length);
    } catch (e) {
      console.error('Notification fetch exception:', e);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // 20s polling
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const markAsRead = async (id: string) => {
    try {
      await supabase.from('notifikasi').update({ is_read: true }).eq('id', id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.error('Failed to mark notification as read:', e);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;
    try {
      const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);
      if (unreadIds.length === 0) return;

      await supabase.from('notifikasi').update({ is_read: true }).in('id', unreadIds);
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (e) {
      console.error('Failed to mark all notifications as read:', e);
    }
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isLoading,
        refreshNotifications: fetchNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

