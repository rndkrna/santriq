import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Tag,
} from 'lucide-react';
import { kalenderService, KalenderEventParsed } from '../../services/kalenderService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';

export const WaliKalenderPage: React.FC = () => {
  const [events, setEvents] = useState<KalenderEventParsed[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setIsLoading(true);
      const data = await kalenderService.getEvents();
      setEvents(data);
    } catch (e) {
      console.error('Failed to load events:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const selectedDayEvents = events.filter((e) => e.tanggal === selectedDate);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-900">Kalender Pondok</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          Jadwal libur santri, agenda pengajian, dan kalender akademik pesantren
        </p>
      </div>

      {/* Calendar Card */}
      <div className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-800">
            {monthNames[month]} {year}
          </h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() =>
                setCurrentDate(new Date(year, month - 1, 1))
              }
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() =>
                setCurrentDate(new Date(year, month + 1, 1))
              }
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Days Header */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          {daysOfWeek.map((d, i) => (
            <div key={d} className={i === 5 ? 'text-emerald-700' : ''}>
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstDayIndex }).map((_, i) => (
            <div key={`empty-${i}`} className="h-10" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(
              day
            ).padStart(2, '0')}`;
            const dayEvents = events.filter((e) => e.tanggal === dateStr);
            const isSelected = selectedDate === dateStr;
            const isToday =
              new Date().toISOString().split('T')[0] === dateStr;

            return (
              <button
                key={day}
                onClick={() => setSelectedDate(dateStr)}
                className={`h-10 rounded-xl border text-center transition-all flex flex-col items-center justify-center relative ${
                  isSelected
                    ? 'bg-[#E67E22] text-white border-[#E67E22] shadow-sm'
                    : isToday
                    ? 'bg-amber-50 border-amber-300 text-slate-900 font-bold'
                    : 'bg-white border-slate-100 text-slate-800'
                }`}
              >
                <span className="text-xs">{day}</span>
                {dayEvents.length > 0 && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full mt-0.5 ${
                      isSelected ? 'bg-amber-300' : 'bg-[#E67E22]'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Events */}
      <div>
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5">
          Kegiatan: {formatDate(selectedDate)}
        </h3>

        <div className="space-y-2.5">
          {selectedDayEvents.length === 0 ? (
            <div className="text-center py-8 text-slate-400 text-xs bg-white rounded-2xl border border-slate-100/80 shadow-sm">
              Tidak ada agenda kegiatan pondok pada tanggal ini.
            </div>
          ) : (
            selectedDayEvents.map((e) => (
              <div key={e.id} className="p-4 bg-white rounded-2xl border border-slate-100/80 shadow-sm border-l-4 border-l-[#E67E22] space-y-1.5">
                <h4 className="font-bold text-sm text-slate-900">{e.judul}</h4>
                <div className="space-y-1 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    <span>{e.waktu}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    <span>{e.lokasi}</span>
                  </div>
                  <div className="flex items-center gap-1.5 pt-1">
                    <Tag className="h-3.5 w-3.5 text-slate-400" />
                    <Badge variant="primary" size="sm">
                      {e.kategori}
                    </Badge>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

