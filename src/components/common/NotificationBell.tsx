import React, { useState } from 'react';
import { Bell, CheckCheck, Clock } from 'lucide-react';
import { useNotifications } from '../../contexts/NotificationContext';
import { Modal } from './Modal';
import { formatDateTime } from '../../utils/formatters';

export const NotificationBell: React.FC = () => {
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="relative rounded-full bg-[#F1F4F9] p-2.5 text-[#435B48] hover:bg-slate-200 transition-colors focus:outline-none"
        aria-label="Notifikasi"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E67E22] px-1 text-[11px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Pemberitahuan & Notifikasi"
        subtitle="Daftar pembaruan aktivitas dan pemberitahuan sistem terkini"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {unreadCount > 0 ? `${unreadCount} Belum Dibaca` : 'Semua Notifikasi'}
            </span>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E67E22] hover:text-[#D35400] transition-colors"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tandai Semua Dibaca
              </button>
            )}
          </div>

          <div className="max-h-[60vh] overflow-y-auto space-y-2.5 pr-1">
            {notifications.length === 0 ? (
              <div className="py-12 text-center text-slate-400">
                <Bell className="mx-auto h-10 w-10 text-slate-300 stroke-1 mb-2" />
                <p className="text-sm">Tidak ada notifikasi saat ini.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => !notif.is_read && markAsRead(notif.id)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    notif.is_read
                      ? 'bg-slate-50/70 border-slate-100 text-slate-600'
                      : 'bg-emerald-50/40 border-emerald-100 text-slate-900 shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-sm font-bold text-[#435B48]">
                      {notif.judul}
                    </h4>
                    {!notif.is_read && (
                      <span className="h-2 w-2 rounded-full bg-[#E67E22] shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {notif.pesan}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>{formatDateTime(notif.created_at)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    </>
  );
};

