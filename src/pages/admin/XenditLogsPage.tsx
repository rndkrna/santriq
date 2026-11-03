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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#435B48]">
            Monitoring Pembayaran (Xendit)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Log callback webhook dan status transaksi payment gateway otomatis
          </p>
        </div>

        <Button
          variant="outline"
          icon={<RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />}
          onClick={loadLogs}
        >
          Muat Ulang
        </Button>
      </div>

      {/* Logs Table */}
      <Card className="p-0 overflow-hidden">
        {isLoading ? (
          <div className="py-20 text-center text-sm text-slate-400">Memuat log transaksi...</div>
        ) : logs.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <CreditCard className="mx-auto h-12 w-12 text-slate-300 stroke-1 mb-2" />
            <p className="text-sm font-semibold">Belum ada riwayat webhook pembayaran Xendit.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-700">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Waktu Callback</th>
                  <th className="py-3.5 px-4 font-semibold">External ID</th>
                  <th className="py-3.5 px-4 font-semibold">Metode</th>
                  <th className="py-3.5 px-4 font-semibold">Nominal</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Payload</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900">
                      {log.external_id || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {log.payment_method || 'QRIS / VA'}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {formatRupiah(log.amount)}
                    </td>
                    <td className="py-3.5 px-4">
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
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {log.payload ? (
                        <button
                          onClick={() => setSelectedPayload(log.payload)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#435B48] hover:underline"
                        >
                          <Eye className="h-3.5 w-3.5" /> Detail
                        </button>
                      ) : (
                        <span className="text-slate-300">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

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

