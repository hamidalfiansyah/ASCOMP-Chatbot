import React, { useState } from 'react';
import {
  Plus,
  Search,
  Wrench,
  Trash2,
  Edit3,
  Smartphone,
  Save,
  ExternalLink,
  LogOut,
  AlertCircle,
  ArrowLeft
} from 'lucide-react';
import { ServiceRecord, ServiceStatus } from '../types';
import { AdminUserLike } from '../utils/adminRoute';

interface AdminPageProps {
  adminUser: AdminUserLike | null;
  onExitAdminPortal: () => void;
  onLogout: () => Promise<void>;
  services: ServiceRecord[];
  onAddService: (newRecord: Omit<ServiceRecord, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateStatus: (id: string, newStatus: ServiceStatus, notes?: string) => Promise<void>;
  onUpdateService: (id: string, updates: Partial<ServiceRecord>) => Promise<void>;
  onDeleteService: (id: string) => Promise<void>;
  onTestReceiptInChat: (receiptNumber: string) => void;
}

const ALL_STATUSES: ServiceStatus[] = [
  'Menunggu Antrean',
  'Sedang Dicek',
  'Dalam Perbaikan',
  'Selesai & Siap Diambil'
];

export const AdminPage: React.FC<AdminPageProps> = ({
  adminUser,
  onExitAdminPortal,
  onLogout,
  services,
  onAddService,
  onUpdateStatus,
  onUpdateService,
  onDeleteService,
  onTestReceiptInChat
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    receiptNumber: '',
    customerName: '',
    customerPhone: '',
    deviceType: 'Smartphone' as const,
    deviceModel: '',
    issueDescription: '',
    status: 'Menunggu Antrean' as ServiceStatus,
    estimatedCost: 'Rp 50.000',
    estimatedTime: '1 Jam',
    technicianNotes: ''
  });

  if (!adminUser) return null;

  const handleOpenAddForm = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setFormData({
      receiptNumber: `ASC-${randomNum}`,
      customerName: '',
      customerPhone: '',
      deviceType: 'Smartphone',
      deviceModel: '',
      issueDescription: '',
      status: 'Menunggu Antrean',
      estimatedCost: 'Rp 50.000',
      estimatedTime: '1 Jam',
      technicianNotes: 'Pemeriksaan awal teknisi.'
    });
    setEditingId(null);
    setShowAddForm(true);
  };

  const handleOpenEdit = (service: ServiceRecord) => {
    setFormData({
      receiptNumber: service.receiptNumber,
      customerName: service.customerName,
      customerPhone: service.customerPhone,
      deviceType: service.deviceType,
      deviceModel: service.deviceModel,
      issueDescription: service.issueDescription,
      status: service.status,
      estimatedCost: service.estimatedCost,
      estimatedTime: service.estimatedTime,
      technicianNotes: service.technicianNotes
    });
    setEditingId(service.id);
    setShowAddForm(true);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);
    if (!formData.customerName.trim() || !formData.deviceModel.trim()) {
      setActionError('Nama pelanggan dan model perangkat wajib diisi.');
      return;
    }

    try {
      if (editingId) {
        await onUpdateService(editingId, formData);
      } else {
        await onAddService(formData);
      }
      setShowAddForm(false);
      setEditingId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Gagal menyimpan data servis.');
    }
  };

  const filteredServices = services.filter((s) => {
    const matchesSearch =
      s.receiptNumber.toLowerCase().includes(search.toLowerCase()) ||
      s.customerName.toLowerCase().includes(search.toLowerCase()) ||
      s.deviceModel.toLowerCase().includes(search.toLowerCase()) ||
      s.customerPhone.includes(search);

    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: ServiceStatus) => {
    switch (status) {
      case 'Menunggu Antrean':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Sedang Dicek':
        return 'bg-sky-100 text-sky-800 border-sky-300';
      case 'Dalam Perbaikan':
        return 'bg-indigo-100 text-indigo-800 border-indigo-300';
      case 'Selesai & Siap Diambil':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="min-h-dvh w-full overflow-x-hidden bg-[#F9FAFB] text-slate-900 font-sans antialiased flex flex-col">
      {/* Top Page Header */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 sm:px-6 py-3.5 sm:py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/logo-ascomp.png"
              alt="ASCOMP"
              className="h-6 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-bold text-slate-900 text-base sm:text-lg leading-tight">Panel Kelola Servis</h1>
              </div>
              <p className="text-xs text-slate-500 line-clamp-2 sm:line-clamp-none">
                Kelola pendaftaran servis, progres teknisi, dan status resi yang tersinkronisasi ke Firebase & Chatbot
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onExitAdminPortal}
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Chat Publik</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar dari akun admin"
              className="flex items-center gap-1.5 px-3 py-2 min-h-[40px] sm:min-h-0 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-4 sm:space-y-5">
        {/* Action Bar */}
        <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 absolute left-3 top-3 sm:top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nomor resi, pelanggan, atau tipe..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 sm:py-2 text-base sm:text-xs rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto py-2.5 sm:py-2 px-3 text-sm sm:text-xs rounded-xl border border-slate-300 bg-white text-slate-700 focus:outline-none focus:border-blue-600 cursor-pointer"
            >
              <option value="all">Semua Status ({services.length})</option>
              {ALL_STATUSES.map(st => (
                <option key={st} value={st}>
                  {st} ({services.filter(s => s.status === st).length})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleOpenAddForm}
              className="w-full md:w-auto min-h-[42px] sm:min-h-0 flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Servis Baru</span>
            </button>
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{actionError}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-red-500 hover:text-red-700 text-xs font-medium cursor-pointer"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Inline Add / Edit Form Card */}
        {showAddForm && (
          <div className="bg-white p-5 rounded-2xl border-2 border-blue-500/30 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Wrench className="w-4 h-4 text-blue-600" />
                {editingId ? 'Edit Data Servis' : 'Input Pendaftaran Servis Baru'}
              </h2>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                Tutup Form
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-4 text-sm sm:text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Nomor Resi (Unik)
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.receiptNumber}
                    onChange={(e) => setFormData({ ...formData, receiptNumber: e.target.value.toUpperCase() })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 font-mono font-bold text-blue-700"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Nama Pelanggan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    No. WhatsApp / Telepon
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: 08123456789"
                    value={formData.customerPhone}
                    onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Jenis Perangkat
                  </label>
                  <select
                    value={formData.deviceType}
                    onChange={(e) => setFormData({ ...formData, deviceType: e.target.value as 'Smartphone' })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 bg-white"
                  >
                    <option value="Smartphone">Smartphone Android</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Model / Tipe Smartphone
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Samsung A52 / Poco X3 / Redmi Note 10"
                    value={formData.deviceModel}
                    onChange={(e) => setFormData({ ...formData, deviceModel: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Status Pengerjaan
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ServiceStatus })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 bg-white font-semibold text-slate-800"
                  >
                    {ALL_STATUSES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Keluhan / Kerusakan Perangkat
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Layar retak setelah jatuh, sentuhan kadang loncat"
                    value={formData.issueDescription}
                    onChange={(e) => setFormData({ ...formData, issueDescription: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Catatan Teknisi
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Contoh: Sparepart sudah ready, pemasangan LCD baru selesai ditest."
                    value={formData.technicianNotes}
                    onChange={(e) => setFormData({ ...formData, technicianNotes: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Estimasi Biaya
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Rp 350.000"
                    value={formData.estimatedCost}
                    onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Estimasi Waktu Pengerjaan
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: 1 - 2 Jam / 1 Hari"
                    value={formData.estimatedTime}
                    onChange={(e) => setFormData({ ...formData, estimatedTime: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="min-h-[42px] sm:min-h-0 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] sm:min-h-0 flex items-center justify-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-xs cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingId ? 'Simpan Perubahan' : 'Daftarkan Servis'}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Service Records List */}
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center text-slate-400 border border-slate-200">
            <Wrench className="w-8 h-8 mx-auto mb-2 opacity-40 text-slate-400" />
            <p className="text-sm font-medium text-slate-600">Tidak ada data servis yang sesuai kriteria.</p>
            <p className="text-xs text-slate-400 mt-1">Coba ubah kata kunci pencarian atau tambah servis baru.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3.5 md:gap-4"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded text-xs shrink-0">
                        {service.receiptNumber}
                      </span>
                      <span className="font-bold text-slate-900 text-sm break-words">
                        {service.deviceModel}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 break-words">
                      {service.customerName} • {service.customerPhone}
                    </p>
                    <p className="text-xs text-slate-700 mt-1 line-clamp-2">
                      <span className="text-slate-400">Kendala:</span> {service.issueDescription}
                    </p>
                  </div>
                </div>

                <div className="flex-1 md:max-w-sm space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500 font-medium">Ubah Status:</span>
                    <select
                      value={service.status}
                      onChange={async (e) => {
                        setActionError(null);
                        try {
                          await onUpdateStatus(service.id, e.target.value as ServiceStatus);
                        } catch (err) {
                          setActionError(err instanceof Error ? err.message : 'Gagal memperbarui status servis.');
                        }
                      }}
                      className={`text-xs font-semibold py-1.5 sm:py-1 px-2.5 rounded-lg border cursor-pointer focus:outline-none ${getStatusColor(service.status)}`}
                    >
                      {ALL_STATUSES.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2 italic">
                    Catatan: {service.technicianNotes || '-'}
                  </p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-3 pt-2.5 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                  <div className="text-left md:text-right">
                    <div className="font-bold text-slate-900 text-xs">{service.estimatedCost}</div>
                    <div className="text-[10px] text-slate-400">{service.estimatedTime}</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onTestReceiptInChat(service.receiptNumber)}
                      title="Uji tanya resi ini ke chatbot"
                      className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors cursor-pointer"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenEdit(service)}
                      title="Edit detail servis"
                      className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    {pendingDeleteId === service.id ? (
                      <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-lg px-2.5 py-1.5">
                        <button
                          type="button"
                          onClick={async () => {
                            setActionError(null);
                            try {
                              await onDeleteService(service.id);
                              setPendingDeleteId(null);
                            } catch (err) {
                              setActionError(err instanceof Error ? err.message : 'Gagal menghapus data servis.');
                            }
                          }}
                          className="text-xs font-semibold text-red-700 hover:underline cursor-pointer"
                        >
                          Hapus
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteId(null)}
                          className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer ml-1"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(service.id)}
                        title="Hapus servis"
                        className="min-w-[38px] min-h-[38px] sm:min-w-0 sm:min-h-0 flex items-center justify-center p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 py-3.5 text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>
            Total <span className="font-semibold text-slate-700">{services.length}</span> data servis terdaftar
          </span>
          <span>ASCOMP Service Management</span>
        </div>
      </footer>
    </div>
  );
};
