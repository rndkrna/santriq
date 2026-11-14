import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Tag,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useDialog } from '../../contexts/DialogContext';
import { kalenderService, KalenderEventParsed } from '../../services/kalenderService';
import { formatDate } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const KalenderPage: React.FC = () => {
  const { role } = useAuth();
  const { confirm, alert, toast } = useDialog();
  const isSuperAdmin = role === 'super_admin' || role === 'admin';

  const [events, setEvents] = useState<KalenderEventParsed[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [isLoading, setIsLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formJudul, setFormJudul] = useState('');
  const [formTanggal, setFormTanggal] = useState(selectedDate);
  const [formLokasi, setFormLokasi] = useState('Masjid Jami');
  const [formWaktu, setFormWaktu] = useState('08:00 WIB');
  const [formKategori, setFormKategori] = useState('Akademik');
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleOpenAdd = () => {
    setFormJudul('');
    setFormTanggal(selectedDate);
    setFormLokasi('Masjid Jami');
    setFormWaktu('08:00 WIB');
    setFormKategori('Akademik');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formJudul.trim()) {
      alert({
        title: 'Judul Wajib Diisi',
        message: 'Silakan isi judul kegiatan terlebih dahulu.',
        type: 'warning',
      });
      return;
    }

    try {
      setIsSubmitting(true);
      await kalenderService.createEvent({
        judul: formJudul.trim(),
        tanggal: formTanggal,
        lokasi: formLokasi.trim(),
        waktu: formWaktu.trim(),
        kategori: formKategori,
      });

      setIsModalOpen(false);
      await loadEvents();
      toast('Kegiatan berhasil ditambahkan ke kalender', 'success');
    } catch (err: any) {
      alert({
        title: 'Gagal Menambah Kegiatan',
        message: err.message,
        type: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await confirm({
      title: 'Hapus Kegiatan',
      message: 'Apakah Anda yakin ingin menghapus kegiatan ini dari kalender?',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      variant: 'danger',
    });
    if (confirmed) {
      try {
        await kalenderService.deleteEvent(id);
        setEvents((prev) => prev.filter((e) => e.id !== id));
        toast('Kegiatan berhasil dihapus dari kalender', 'info');
      } catch (err: any) {
        alert({
          title: 'Gagal Menghapus Kegiatan',
          message: err.message,
          type: 'error',
        });
      }
    }
  };

  // Calendar Grid Calculations
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthNames = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
  ];

  const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  // Events on selected day
  const selectedDayEvents = events.filter((e) => e.tanggal === selectedDate);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Kalender</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Agenda pengajian, libur santri, ujian tahfidz, dan acara resmi pondok
          </p>
        </div>

        {isSuperAdmin && (
          <button
            onClick={handleOpenAdd}
            className="h-10 w-10 rounded-full bg-[#E67E22] text-white flex items-center justify-center shadow-lg shadow-[#E67E22]/30 hover:bg-[#D35400] transition-colors"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left 2 Cols: Calendar Grid — matching CODETEA-5 */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100/80 p-5 shadow-sm">
          {/* Month Header */}
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-bold text-slate-900">
              {monthNames[month]} {year}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handlePrevMonth}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Days of week */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            {daysOfWeek.map((d, i) => (
              <div key={d} className={i === 5 ? 'text-[#435B48]' : ''}>
                {d}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty cells before month start */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-11 sm:h-14" />
            ))}

            {/* Days of the month */}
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
                <div
                  key={day}
                  onClick={() => setSelectedDate(dateStr)}
                  className={`h-11 sm:h-14 p-1 rounded-xl text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-[#E67E22] text-white shadow-md shadow-[#E67E22]/25'
                      : isToday
                      ? 'bg-[#E67E22]/10 text-[#E67E22] font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`text-xs font-semibold ${
                      isSelected ? 'text-white' : ''
                    }`}
                  >
                    {day}
                  </span>

                  {dayEvents.length > 0 && (
                    <div className="flex gap-0.5">
                      {dayEvents.slice(0, 3).map((e) => (
                        <span
                          key={e.id}
                          className={`h-1 w-1 rounded-full ${
                            isSelected ? 'bg-white/80' : 'bg-[#E67E22]'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 1 Col: Selected Date Events List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {formatDate(selectedDate)}
            </h3>
            {isSuperAdmin && (
              <button
                onClick={handleOpenAdd}
                className="text-xs font-bold text-[#E67E22] hover:text-[#D35400] flex items-center gap-1"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah
              </button>
            )}
          </div>

          <div className="space-y-3">
            {selectedDayEvents.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-100/80 text-center py-12 text-slate-400 shadow-sm">
                <CalendarIcon className="mx-auto h-10 w-10 text-slate-300 mb-2 stroke-1" />
                <p className="text-xs font-semibold">Tidak ada kegiatan pada tanggal ini.</p>
              </div>
            ) : (
              selectedDayEvents.map((e) => (
                <div key={e.id} className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm border-l-4 border-l-[#E67E22]">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-sm text-slate-900">{e.judul}</h4>
                    {isSuperAdmin && (
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="mt-2 space-y-1 text-xs text-slate-600">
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

      {/* Modal Tambah Kegiatan */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Tambah Kegiatan Kalender Pondok"
        maxWidth="md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
              Nama / Judul Kegiatan *
            </label>
            <input
              type="text"
              required
              value={formJudul}
              onChange={(e) => setFormJudul(e.target.value)}
              placeholder="Contoh: Pengajian Akbar & Wisuda Tahfidz"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Tanggal Kegiatan
              </label>
              <input
                type="date"
                required
                value={formTanggal}
                onChange={(e) => setFormTanggal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Waktu Pelaksanaan
              </label>
              <input
                type="text"
                required
                value={formWaktu}
                onChange={(e) => setFormWaktu(e.target.value)}
                placeholder="Contoh: 08:00 - Selesai"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Lokasi Kegiatan
              </label>
              <input
                type="text"
                required
                value={formLokasi}
                onChange={(e) => setFormLokasi(e.target.value)}
                placeholder="Contoh: Aula Utama / Masjid"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Kategori
              </label>
              <select
                value={formKategori}
                onChange={(e) => setFormKategori(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#435B48] focus:outline-none focus:ring-1 focus:ring-[#435B48]"
              >
                <option value="Akademik">Akademik & Ujian</option>
                <option value="Tahfidz">Tahfidz & Wisuda</option>
                <option value="Libur">Libur Santri</option>
                <option value="Umum">Kegiatan Umum / PHBI</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="secondary"
              isLoading={isSubmitting}
            >
              Simpan Kegiatan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

