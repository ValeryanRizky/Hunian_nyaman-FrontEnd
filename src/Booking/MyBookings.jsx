import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    Calendar, MapPin, Clock, Loader2,
    CheckCircle, XCircle, Clock as PendingIcon,
    Eye, AlertCircle, CreditCard, Upload, X
} from "lucide-react";
import Sidebar from "../Sidebar/sidebar";
import { useNotification } from "../Notification/NotificationContext";

export default function MyBookings() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [paymentFile, setPaymentFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isCancelling, setIsCancelling] = useState(false);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/bookings/booking-history', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setBookings(data.data || []);
            } else {
                showNotification("Gagal mengambil data booking", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleUploadProof = async () => {
        if (!paymentFile) {
            showNotification("Pilih file bukti pembayaran", "error");
            return;
        }

        setIsUploading(true);
        try {
            const token = localStorage.getItem('token');
            const formData = new FormData();
            formData.append('paymentProof', paymentFile);

            const response = await fetch(`/api/bookings/upload-payment/${selectedBooking.id}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (response.ok) {
                showNotification("Bukti pembayaran berhasil diupload! Menunggu konfirmasi owner.", "success");
                setShowUploadModal(false);
                setPaymentFile(null);
                fetchBookings();
            } else {
                const error = await response.json();
                showNotification(error.message || "Gagal upload bukti pembayaran", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error. Silakan coba lagi.", "error");
        } finally {
            setIsUploading(false);
        }
    };

    const handleCancelBooking = async () => {
        setIsCancelling(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/bookings/cancel/${selectedBooking.id}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                showNotification("Booking berhasil dibatalkan", "success");
                setShowCancelModal(false);
                setSelectedBooking(null);
                fetchBookings();
            } else {
                const error = await response.json();
                showNotification(error.message || "Gagal membatalkan booking", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error. Silakan coba lagi.", "error");
        } finally {
            setIsCancelling(false);
        }
    };

    const openCancelModal = (booking) => {
        setSelectedBooking(booking);
        setShowCancelModal(true);
    };

    const canCancelBooking = (status) => {
        return status === 'PENDING' || status === 'WAITING_CONFIRMATION';
    };

    const canUploadProof = (status) => {
        return status === 'PENDING';
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'SUCCESS':
                return { color: 'bg-green-100 text-green-700', icon: <CheckCircle size={14} />, text: 'Disetujui' };
            case 'PENDING':
                return { color: 'bg-yellow-100 text-yellow-700', icon: <PendingIcon size={14} />, text: 'Menunggu Pembayaran' };
            case 'WAITING_CONFIRMATION':
                return { color: 'bg-blue-100 text-blue-700', icon: <Clock size={14} />, text: 'Menunggu Konfirmasi Owner' };
            case 'CANCELLED':
                return { color: 'bg-red-100 text-red-700', icon: <XCircle size={14} />, text: 'Dibatalkan' };
            case 'REJECTED':
                return { color: 'bg-red-100 text-red-700', icon: <XCircle size={14} />, text: 'Ditolak Owner' };
            default:
                return { color: 'bg-gray-100 text-gray-700', icon: <AlertCircle size={14} />, text: status };
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    const formatDate = (date) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (isLoading) {
        return (
            <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="animate-spin text-indigo-600 text-5xl mx-auto mb-4" />
                        <p className="text-slate-600">Memuat booking...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
            <Sidebar />

            <div className="flex-1 overflow-y-auto">
                <div className="max-w-6xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            History Booking
                        </h1>
                        <p className="text-slate-500 mt-1">Riwayat pemesanan properti Anda</p>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Calendar className="text-slate-400 text-4xl" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700 mb-2">Belum Ada Booking</h3>
                            <p className="text-slate-500 mb-4">Anda belum melakukan booking properti apapun</p>
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all"
                            >
                                Cari Properti Sekarang
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bookings.map((booking) => {
                                const status = getStatusBadge(booking.status);
                                const residence = booking.residence || {};
                                const canCancel = canCancelBooking(booking.status);
                                const canUpload = canUploadProof(booking.status);

                                return (
                                    <div key={booking.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                                        <div className="p-6">
                                            <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                                                <div>
                                                    <h3 className="text-xl font-bold text-slate-800 mb-1">
                                                        {residence.title || 'Properti'}
                                                    </h3>
                                                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                                                        <MapPin size={14} className="text-indigo-500" />
                                                        <span>{residence.city || '-'}</span>
                                                    </div>
                                                </div>
                                                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                                                    {status.icon}
                                                    <span>{status.text}</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Calendar size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Tanggal Mulai</p>
                                                        <p className="font-medium">{formatDate(booking.startDate)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Calendar size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Tanggal Selesai</p>
                                                        <p className="font-medium">{formatDate(booking.endDate)}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Clock size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Durasi</p>
                                                        <p className="font-medium">{booking.duration} bulan</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm">
                                                    <CreditCard size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Total Harga</p>
                                                        <p className="font-bold text-indigo-600">Rp {formatPrice(booking.totalPrice)}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                                                <button
                                                    onClick={() => navigate(`/detail-property/${residence.category === 'KOS' ? 'kost' : 'apartment'}/${booking.residenceId}`)}
                                                    className="flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors text-sm font-medium"
                                                >
                                                    <Eye size={16} />
                                                    Detail Properti
                                                </button>

                                                {canUpload && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedBooking(booking);
                                                            setShowUploadModal(true);
                                                        }}
                                                        className="flex items-center gap-2 px-4 py-2 text-green-600 bg-green-50 rounded-xl hover:bg-green-100 transition-colors text-sm font-medium"
                                                    >
                                                        <Upload size={16} />
                                                        Upload Bukti Bayar
                                                    </button>
                                                )}

                                                {canCancel && (
                                                    <button
                                                        onClick={() => openCancelModal(booking)}
                                                        className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium"
                                                    >
                                                        <XCircle size={16} />
                                                        Batalkan Booking
                                                    </button>
                                                )}
                                            </div>

                                            {booking.status === 'WAITING_CONFIRMATION' && (
                                                <div className="mt-4 p-2 bg-blue-50 rounded-lg text-center">
                                                    <p className="text-xs text-blue-600">
                                                        Booking sedang menunggu konfirmasi dari pemilik properti
                                                    </p>
                                                </div>
                                            )}
                                            {booking.status === 'SUCCESS' && (
                                                <div className="mt-4 p-2 bg-green-50 rounded-lg text-center">
                                                    <p className="text-xs text-green-600">
                                                        Booking telah disetujui! Silakan hubungi pemilik properti.
                                                    </p>
                                                </div>
                                            )}
                                            {booking.status === 'REJECTED' && (
                                                <div className="mt-4 p-2 bg-red-50 rounded-lg text-center">
                                                    <p className="text-xs text-red-600">
                                                        Maaf, booking Anda ditolak oleh pemilik properti.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Upload Payment Modal */}
            {showUploadModal && selectedBooking && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Upload Bukti Pembayaran</h3>
                            <button
                                onClick={() => {
                                    setShowUploadModal(false);
                                    setPaymentFile(null);
                                }}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                                <Upload className="text-blue-600 text-2xl" />
                            </div>
                            <p className="text-gray-600 text-sm mb-2">
                                Upload bukti pembayaran untuk booking:
                            </p>
                            <p className="font-semibold text-gray-800">{selectedBooking.residence?.title}</p>
                            <p className="text-indigo-600 font-bold mt-1">
                                Total: Rp {formatPrice(selectedBooking.totalPrice)}
                            </p>
                        </div>
                        <div className="mb-4">
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                File Bukti Transfer
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setPaymentFile(e.target.files[0])}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Format: JPG, PNG (Max 5MB)</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowUploadModal(false);
                                    setPaymentFile(null);
                                }}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleUploadProof}
                                disabled={isUploading}
                                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                            >
                                {isUploading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="animate-spin" size={16} />
                                        Upload...
                                    </span>
                                ) : (
                                    'Upload Bukti'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cancel Booking Modal */}
            {showCancelModal && selectedBooking && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                <XCircle className="text-red-600 text-2xl" size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Batalkan Booking</h3>
                            <p className="text-gray-600">
                                Apakah Anda yakin ingin membatalkan booking ini?
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    setShowCancelModal(false);
                                    setSelectedBooking(null);
                                }}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleCancelBooking}
                                disabled={isCancelling}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
                            >
                                {isCancelling ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="animate-spin" size={16} />
                                        Memproses...
                                    </span>
                                ) : (
                                    'Ya, Batalkan'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}