import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Calendar, Clock, MapPin, Home, User, Phone,
    CreditCard, FileText, ChevronLeft, Loader2,
    CheckCircle, AlertCircle, ArrowRight, Upload, X
} from "lucide-react";
import { useNotification } from "../Notification/NotificationContext";

export default function BookingPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [property, setProperty] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [bookingId, setBookingId] = useState(null);
    const [paymentFile, setPaymentFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [formData, setFormData] = useState({
        startDate: "",
        duration: 1,
        residenceId: id
    });

    useEffect(() => {
        fetchPropertyDetail();
    }, [id]);

    const fetchPropertyDetail = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/residences/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setProperty(data.data);
            } else {
                showNotification("Gagal mengambil data properti", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.startDate) {
            showNotification("Pilih tanggal mulai booking", "error");
            return;
        }

        setIsSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    residenceId: id,
                    startDate: formData.startDate,
                    duration: parseInt(formData.duration)
                })
            });

            const data = await response.json();

            if (response.ok) {
                setBookingId(data.data.id);
                setShowUploadModal(true);
                showNotification("Booking berhasil dibuat! Silakan upload bukti pembayaran.", "success");
            } else {
                showNotification(data.message || "Gagal membuat booking", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsSubmitting(false);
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

            const response = await fetch(`/api/bookings/upload-payment/${bookingId}`, {
                method: 'PATCH',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (response.ok) {
                showNotification("Bukti pembayaran berhasil diupload!", "success");
                setShowUploadModal(false);
                setPaymentFile(null);
                setTimeout(() => {
                    navigate('/my-bookings');
                }, 1500);
            } else {
                const error = await response.json();
                showNotification(error.message || "Gagal upload bukti pembayaran", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsUploading(false);
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    const getMinDate = () => {
        const today = new Date();
        return today.toISOString().split('T')[0];
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-indigo-600 text-5xl mx-auto mb-4" />
                    <p className="text-slate-600">Memuat data properti...</p>
                </div>
            </div>
        );
    }

    if (!property) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="text-red-500 text-5xl mx-auto mb-4" />
                    <p className="text-slate-600 mb-4">Properti tidak ditemukan</p>
                    <button onClick={() => navigate('/dashboard')} className="px-6 py-2 bg-indigo-600 text-white rounded-xl">
                        Kembali ke Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const totalPrice = property.price * formData.duration;
    const imageUrl = property.images?.[0]?.url || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070&auto=format&fit=crop";

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-slate-600 hover:text-indigo-600 transition-colors mb-6 group"
                >
                    <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                    <span>Kembali</span>
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Property Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
                            <div className="relative h-64">
                                <img src={imageUrl} alt={property.title} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                                <div className="absolute bottom-4 left-4">
                                    <span className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-lg text-xs font-bold text-slate-800">
                                        {property.category === 'KOS' ? 'Kos-Kosan' : 'Apartemen'}
                                    </span>
                                </div>
                            </div>
                            <div className="p-6">
                                <h1 className="text-2xl font-bold text-slate-800 mb-2">{property.title}</h1>
                                <div className="flex items-center gap-2 text-slate-500 mb-4">
                                    <MapPin size={16} className="text-indigo-500" />
                                    <span className="text-sm">{property.address}, {property.city}</span>
                                </div>
                                <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                                    <div>
                                        <p className="text-xs text-slate-400">Harga per Bulan</p>
                                        <p className="text-xl font-bold text-indigo-600">Rp {formatPrice(property.price)}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-400">Tipe Hunian</p>
                                        <p className="font-semibold text-slate-700">
                                            {property.genderType === 'PRIA' ? '👨 Khusus Pria' :
                                                property.genderType === 'WANITA' ? '👩 Khusus Wanita' : '👥 Campur'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {property.facilities && property.facilities.length > 0 && (
                            <div className="bg-white rounded-2xl shadow-lg p-6">
                                <h3 className="font-semibold text-slate-800 mb-4">Fasilitas</h3>
                                <div className="flex flex-wrap gap-2">
                                    {property.facilities.map((facility, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs">
                                            {facility.name}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Booking Form */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                            <h2 className="text-xl font-bold text-slate-800 mb-4">Form Booking</h2>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Tanggal Mulai <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <input
                                            type="date"
                                            name="startDate"
                                            value={formData.startDate}
                                            onChange={handleChange}
                                            min={getMinDate()}
                                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Durasi Sewa (Bulan)
                                    </label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                        <select
                                            name="duration"
                                            value={formData.duration}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 appearance-none"
                                        >
                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(month => (
                                                <option key={month} value={month}>{month} Bulan</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">Harga per bulan</span>
                                        <span className="font-semibold">Rp {formatPrice(property.price)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-600">Durasi</span>
                                        <span className="font-semibold">{formData.duration} bulan</span>
                                    </div>
                                    <div className="border-t border-slate-200 pt-2 flex justify-between font-bold">
                                        <span>Total</span>
                                        <span className="text-indigo-600 text-lg">Rp {formatPrice(totalPrice)}</span>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="animate-spin" size={18} />
                                            Memproses...
                                        </>
                                    ) : (
                                        <>
                                            Lanjutkan Booking
                                            <ArrowRight size={18} />
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-4 p-3 bg-blue-50 rounded-xl">
                                <p className="text-xs text-blue-600 text-center">
                                    Setelah booking, Anda akan diminta upload bukti pembayaran
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upload Payment Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-900">Upload Bukti Pembayaran</h3>
                            <button onClick={() => {
                                setShowUploadModal(false);
                                navigate('/my-bookings');
                            }} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-blue-100 flex items-center justify-center">
                                <Upload className="text-blue-600 text-2xl" />
                            </div>
                            <p className="text-gray-600 text-sm mb-2">
                                Booking berhasil dibuat! Silakan upload bukti pembayaran Anda.
                            </p>
                            <p className="text-indigo-600 font-bold">
                                Total: Rp {formatPrice(totalPrice)}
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
                                    navigate('/my-bookings');
                                }}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Nanti Saja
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
                                    'Upload Sekarang'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}