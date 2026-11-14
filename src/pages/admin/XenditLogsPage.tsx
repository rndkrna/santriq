import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { masterService } from '../../services/masterService';
import { XenditLog } from '../../types/database.types';
import { formatRupiah, formatDateTime } from '../../utils/formatters';
import { Card } from '../../components/common/Card';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';

export const XenditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<XenditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPayload, setSelectedPayload] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'ALL' | 'PAID' | 'PENDING' | 'FAILED'>('ALL');

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      setIsLoading(true);
      const data = await masterService.getXenditLogs();
      setLogs(data);
    } catch (e) {
      console.error('Failed to load Xendit logs:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredLogs = logs.filter((log) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'PAID') return log.status === 'PAID' || log.status === 'SUCCESS';
    if (activeTab === 'PENDING') return log.status === 'PENDING';
    return log.status !== 'PAID' && log.status !== 'SUCCESS' && log.status !== 'PENDING';
  });

  const paidCount = logs.filter((l) => l.status === 'PAID' || l.status === 'SUCCESS').length;
  const pendingCount = logs.filter((l) => l.status === 'PENDING').length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Monitoring Pembayaran</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log callback webhook dan status transaksi payment gateway otomatis
          </p>
        </div>

        <button
          onClick={loadLogs}
          className="h-9 w-9 rounded-xl border border-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-100 transition-colors"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100/80 p-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-slate-100 flex items-center justify-center">
              <CreditCard className="h-4 w-4 text-slate-600" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">{logs.length}</p>
              <p className="text-[10px] text-slate-500 font-medium">Total</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100/80 p-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-100 flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-emerald-600" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">{paidCount}</p>
              <p className="text-[10px] text-slate-500 font-medium">Paid</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100/80 p-3.5 shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-amber-100 flex items-center justify-center">
              <Clock className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-slate-900">{pendingCount}</p>
              <p className="text-[10px] text-slate-500 font-medium">Pending</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Chips — matching CODETEA-10 */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: 'ALL', label: 'Semua' },
          { key: 'PAID', label: 'PAID' },
          { key: 'PENDING', label: 'PENDING' },
          { key: 'FAILED', label: 'FAILED' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.key
                ? 'bg-[#435B48] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Payment Cards — matching CODETEA-10 */}
      {isLoading ? (
        <div className="py-20 text-center text-sm text-slate-400">Memuat log transaksi...</div>
      ) : filteredLogs.length === 0 ? (
        <div className="py-16 text-center text-slate-400">
          <CreditCard className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
          <p className="text-sm font-semibold">Belum ada riwayat webhook pembayaran Xendit.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-white rounded-2xl border border-slate-100/80 p-4 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    log.status === 'PAID' || log.status === 'SUCCESS'
                      ? 'bg-emerald-100'
                      : log.status === 'PENDING'
                      ? 'bg-amber-100'
                      : 'bg-rose-100'
                  }`}>
                    {log.status === 'PAID' || log.status === 'SUCCESS' ? (
                      <CheckCircle className="h-4 w-4 text-emerald-600" />
                    ) : log.status === 'PENDING' ? (
                      <Clock className="h-4 w-4 text-amber-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-600" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-mono font-semibold text-slate-900">
                      {log.external_id || '-'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {log.payment_method || 'QRIS / VA'} • {formatDateTime(log.created_at)}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={
                    log.status === 'PAID' || log.status === 'SUCCESS'
                      ? 'success'
                      : log.status === 'PENDING'
                      ? 'warning'
                      : 'danger'
                  }
                >
                  {log.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-50">
                <p className="text-base font-extrabold text-[#435B48]">
                  {formatRupiah(log.amount)}
                </p>
                {log.payload && (
                  <button
                    onClick={() => setSelectedPayload(log.payload)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E67E22] hover:underline"
                  >
                    <Eye className="h-3 w-3" /> Detail
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Payload Inspector */}
      <Modal
        isOpen={!!selectedPayload}
        onClose={() => setSelectedPayload(null)}
        title="Detail Webhook Payload Xendit"
        maxWidth="lg"
      >
        <div className="space-y-4">
          <pre className="p-4 bg-slate-900 text-emerald-400 rounded-xl text-xs overflow-x-auto max-h-96 font-mono">
            {JSON.stringify(selectedPayload, null, 2)}
          </pre>
          <div className="flex justify-end">
            <Button variant="outline" onClick={() => setSelectedPayload(null)}>
              Tutup
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

