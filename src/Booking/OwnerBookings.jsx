import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    MapPin, Home, Loader2, CheckCircle, XCircle,
    Clock, Eye, ChevronLeft, Users, Calendar,
    CreditCard, AlertCircle, Image, X
} from "lucide-react";
import Sidebar from "../Sidebar/sidebar";
import { useNotification } from "../Notification/NotificationContext";

export default function OwnerBookings() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [bookings, setBookings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [selectedImage, setSelectedImage] = useState("");
    const [verifyStatus, setVerifyStatus] = useState('');
    const [isVerifying, setIsVerifying] = useState(false);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/bookings/booking-list', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setBookings(data.data || []);
            } else {
                const error = await response.json();
                showNotification(error.message || "Gagal mengambil data booking", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async () => {
        setIsVerifying(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/bookings/confirm/${selectedBooking.id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: verifyStatus })
            });

            if (response.ok) {
                showNotification(`Booking berhasil ${verifyStatus === 'SUCCESS' ? 'dikonfirmasi' : 'ditolak'}!`, "success");
                setShowVerifyModal(false);
                fetchBookings();
            } else {
                const error = await response.json();
                showNotification(error.message || "Gagal memverifikasi booking", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsVerifying(false);
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'SUCCESS':
                return { color: 'bg-green-100 text-green-700', icon: <CheckCircle size={14} />, text: 'Disetujui' };
            case 'PENDING':
                return { color: 'bg-yellow-100 text-yellow-700', icon: <Clock size={14} />, text: 'Menunggu Pembayaran' };
            case 'WAITING_CONFIRMATION':
                return { color: 'bg-blue-100 text-blue-700', icon: <Clock size={14} />, text: 'Menunggu Konfirmasi' };
            case 'CANCELLED':
                return { color: 'bg-red-100 text-red-700', icon: <XCircle size={14} />, text: 'Dibatalkan' };
            case 'REJECTED':
                return { color: 'bg-red-100 text-red-700', icon: <XCircle size={14} />, text: 'Ditolak' };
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
                <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    <div className="mb-8">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                            Manajemen Booking
                        </h1>
                        <p className="text-slate-500 mt-1">Kelola booking properti Anda</p>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
                            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Users className="text-slate-400 text-4xl" />
                            </div>
                            <h3 className="text-lg font-semibold text-slate-700 mb-2">Belum Ada Booking</h3>
                            <p className="text-slate-500">Belum ada yang melakukan booking di properti Anda</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bookings.map((booking) => {
                                const status = getStatusBadge(booking.status);
                                const residence = booking.residence || {};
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
                                                        <span>{residence.city}, {residence.address?.substring(0, 30)}</span>
                                                    </div>
                                                </div>
                                                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                                                    {status.icon}
                                                    <span>{status.text}</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Users size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Penyewa</p>
                                                        <p className="font-medium">{booking.user?.name || '-'}</p>
                                                        <p className="text-xs text-slate-400">{booking.user?.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 text-sm">
                                                    <Calendar size={16} className="text-indigo-500" />
                                                    <div>
                                                        <p className="text-xs text-slate-400">Periode Sewa</p>
                                                        <p className="font-medium text-xs">
                                                            {formatDate(booking.startDate)} - {formatDate(booking.endDate)}
                                                        </p>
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

                                            {/* Bukti Pembayaran */}
                                            {booking.paymentProof && (
                                                <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                                    <div className="flex items-center justify-between mb-2">
                                                        <div className="flex items-center gap-2">
                                                            <Image size={14} className="text-indigo-500" />
                                                            <p className="text-xs font-semibold text-slate-700">Bukti Pembayaran:</p>
                                                        </div>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedImage(booking.paymentProof);
                                                                setShowImageModal(true);
                                                            }}
                                                            className="text-indigo-600 hover:text-indigo-700 text-xs font-medium flex items-center gap-1"
                                                        >
                                                            <Eye size={12} />
                                                            Lihat Bukti
                                                        </button>
                                                    </div>
                                                    <div
                                                        onClick={() => {
                                                            setSelectedImage(booking.paymentProof);
                                                            setShowImageModal(true);
                                                        }}
                                                        className="mt-2 cursor-pointer group inline-block"
                                                    >
                                                        {booking.paymentProof.match(/\.(jpeg|jpg|gif|png|webp)$/i) ? (
                                                            <div className="relative">
                                                                <img
                                                                    src={booking.paymentProof}
                                                                    alt="Bukti Pembayaran"
                                                                    className="w-24 h-24 object-cover rounded-lg border border-slate-200 shadow-sm group-hover:shadow-md transition-shadow"
                                                                />
                                                                <div className="absolute inset-0 bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                                    <Eye size={16} className="text-white" />
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <a
                                                                href={booking.paymentProof}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-indigo-600 hover:underline text-sm flex items-center gap-2"
                                                            >
                                                                <Image size={16} />
                                                                Lihat File Bukti
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                                                <button
                                                    onClick={() => navigate(`/detail-property/${residence.category === 'KOS' ? 'kost' : 'apartment'}/${booking.residenceId}`)}
                                                    className="flex items-center gap-2 px-4 py-2 text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors text-sm font-medium"
                                                >
                                                    <Eye size={16} />
                                                    Detail Properti
                                                </button>
                                                {booking.status === 'WAITING_CONFIRMATION' && (
                                                    <>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedBooking(booking);
                                                                setVerifyStatus('SUCCESS');
                                                                setShowVerifyModal(true);
                                                            }}
                                                            className="flex items-center gap-2 px-4 py-2 text-green-600 bg-green-50 rounded-xl hover:bg-green-100 transition-colors text-sm font-medium"
                                                        >
                                                            <CheckCircle size={16} />
                                                            Konfirmasi
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedBooking(booking);
                                                                setVerifyStatus('REJECTED');
                                                                setShowVerifyModal(true);
                                                            }}
                                                            className="flex items-center gap-2 px-4 py-2 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors text-sm font-medium"
                                                        >
                                                            <XCircle size={16} />
                                                            Tolak
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Verify Modal */}
            {showVerifyModal && selectedBooking && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="text-center mb-4">
                            <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${verifyStatus === 'SUCCESS' ? 'bg-green-100' : 'bg-red-100'}`}>
                                {verifyStatus === 'SUCCESS' ?
                                    <CheckCircle className="text-green-600 text-2xl" size={32} /> :
                                    <XCircle className="text-red-600 text-2xl" size={32} />
                                }
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {verifyStatus === 'SUCCESS' ? 'Konfirmasi Booking' : 'Tolak Booking'}
                            </h3>
                            <p className="text-gray-600">
                                {verifyStatus === 'SUCCESS'
                                    ? 'Apakah Anda yakin ingin mengkonfirmasi booking ini?'
                                    : 'Apakah Anda yakin ingin menolak booking ini?'
                                }
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowVerifyModal(false)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Batal
                            </button>
                            <button
                                onClick={handleVerify}
                                disabled={isVerifying}
                                className={`flex-1 px-4 py-2.5 text-white font-medium rounded-xl transition-all disabled:opacity-50 ${verifyStatus === 'SUCCESS' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                            >
                                {isVerifying ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <Loader2 className="animate-spin" size={16} />
                                        Memproses...
                                    </span>
                                ) : (
                                    verifyStatus === 'SUCCESS' ? 'Ya, Konfirmasi' : 'Ya, Tolak'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Image Modal - Preview Bukti Transfer */}
            {showImageModal && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
                    <div className="relative max-w-3xl w-full mx-4">
                        {/* Tombol Close di pojok kanan atas card */}
                        <button
                            onClick={() => setShowImageModal(false)}
                            className="absolute -top-3 -right-3 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 transition-colors z-20"
                        >
                            <X size={20} className="text-gray-700" />
                        </button>
                        <div className="bg-white rounded-2xl overflow-hidden shadow-2xl">
                            <div className="p-4 border-b border-gray-200 bg-gray-50">
                                <h3 className="text-lg font-semibold text-gray-900">Bukti Pembayaran</h3>
                                <p className="text-xs text-gray-500 mt-1">Klik gambar untuk memperbesar</p>
                            </div>
                            <div className="p-4 flex justify-center bg-gray-100">
                                <img
                                    src={selectedImage}
                                    alt="Bukti Pembayaran"
                                    className="max-w-full max-h-[500px] w-auto h-auto object-contain rounded-lg shadow-md cursor-pointer hover:opacity-95 transition-opacity"
                                    onClick={() => window.open(selectedImage, '_blank')}
                                />
                            </div>
                            <div className="p-4 border-t border-gray-200 flex justify-end gap-3 bg-gray-50">
                                <button
                                    onClick={() => setShowImageModal(false)}
                                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
                                >
                                    Tutup
                                </button>
                                <a
                                    href={selectedImage}
                                    download
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                                >
                                    <Image size={16} />
                                    Download Gambar
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}