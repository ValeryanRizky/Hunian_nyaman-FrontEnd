import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    MapPin, Heart, Share2, Waves, Car, Brush, Dumbbell,
    Shirt, ShieldCheck, ShoppingCart, MessageCircle,
    CreditCard, ChevronLeft, Star, Calendar, MessageSquare, Loader2
} from "lucide-react";
import { useNotification } from "../Notification/NotificationContext";
import ReviewSection from "../Review/ReviewSection";

export default function DetailProperty() {
    const { type, id } = useParams();
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [property, setProperty] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [isLoadingRec, setIsLoadingRec] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchPropertyDetail();
    }, [id]);

    const fetchPropertyDetail = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/residences/${id}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setProperty(data.data);
                if (data.data.images && data.data.images.length > 0) {
                    setSelectedImage(data.data.images[0].url);
                }
                fetchRecommendations();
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

    const fetchRecommendations = async () => {
        setIsLoadingRec(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/residences/recommendations', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const filtered = (data.data || []).filter(p => p.id !== id).slice(0, 4);
                setRecommendations(filtered);
            }
        } catch (error) {
            console.error("Error fetching recommendations:", error);
        } finally {
            setIsLoadingRec(false);
        }
    };

    const handleBooking = () => {
        navigate(`/booking/${id}`);
    };

    // Fungsi untuk memformat nomor WhatsApp dengan benar
    const formatWhatsAppNumber = (whatsapp) => {
        if (!whatsapp) return "";
        // Hapus semua karakter non-digit
        let cleanNumber = whatsapp.toString().replace(/\D/g, '');

        // Jika dimulai dengan 0, ganti dengan 62
        if (cleanNumber.startsWith('0')) {
            cleanNumber = '62' + cleanNumber.slice(1);
        }

        // Jika dimulai dengan 8, tambahkan 62 di depan
        if (cleanNumber.startsWith('8')) {
            cleanNumber = '62' + cleanNumber;
        }

        return cleanNumber;
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    const getAverageRating = (reviews) => {
        if (!reviews || reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="animate-spin text-blue-600 text-5xl mx-auto mb-4" />
                    <p className="text-slate-600 font-medium">Memuat detail properti...</p>
                </div>
            </div>
        );
    }

    if (!property) {
        return (
            <div className="min-h-screen bg-slate-50/50 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-slate-600 mb-4">Data properti tidak ditemukan</p>
                    <button onClick={() => navigate('/dashboard')} className="px-6 py-2 bg-blue-600 text-white rounded-xl">
                        Kembali ke Dashboard
                    </button>
                </div>
            </div>
        );
    }

    const rating = getAverageRating(property.reviews || []);
    const imageList = property.images || [];
    const mainImage = selectedImage || (imageList[0]?.url) || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070&auto=format&fit=crop";

    // Format nomor WhatsApp untuk link
    const whatsappNumber = formatWhatsAppNumber(property.whatsapp);
    const whatsappLink = `https://wa.me/${whatsappNumber}?text=Halo%2C%20saya%20tertarik%20dengan%20properti%20${encodeURIComponent(property.title)}%20yang%20Anda%20kelola.%20Apakah%20masih%20tersedia%3F`;

    return (
        <div className="min-h-screen bg-slate-50/50 pb-20 font-sans">
            <div className="max-w-7xl mx-auto px-6 py-6 flex justify-between items-center">
                <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-2 font-bold text-slate-800 hover:text-blue-600 transition-colors"
                >
                    <ChevronLeft size={24} /> Back to Dashboard
                </button>
                <div className="flex gap-3">
                    <button className="p-3 bg-white rounded-full border border-slate-200 shadow-sm hover:bg-slate-50 transition-all">
                        <Share2 size={20} className="text-slate-600" />
                    </button>
                    <button className="p-3 bg-white rounded-full border border-slate-200 shadow-sm hover:bg-slate-50 transition-all">
                        <Heart size={20} className="text-slate-400 hover:text-red-500 transition-colors" />
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-12">
                    {/* Image Gallery */}
                    <div className="grid grid-cols-4 grid-rows-2 gap-4 h-[550px]">
                        <div className="col-span-2 row-span-2 rounded-[2.5rem] overflow-hidden shadow-sm">
                            <img src={mainImage} className="w-full h-full object-cover" alt={property.title} />
                        </div>
                        {imageList.slice(1, 5).map((img, idx) => (
                            <div
                                key={idx}
                                className={`col-span-1 rounded-[2rem] overflow-hidden shadow-sm cursor-pointer ${idx === 1 ? 'row-span-1' : ''}`}
                                onClick={() => setSelectedImage(img.url)}
                            >
                                <img src={img.url} className="w-full h-full object-cover" alt={`Property ${idx + 2}`} />
                            </div>
                        ))}
                        {imageList.length < 5 && (
                            <div className="col-span-2 rounded-[2.5rem] overflow-hidden shadow-sm bg-gray-200 flex items-center justify-center">
                                <span className="text-gray-400">More images</span>
                            </div>
                        )}
                    </div>

                    {/* Title & Location */}
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 mb-2">{property.title}</h1>
                        <div className="flex items-center text-slate-500 font-semibold tracking-tight">
                            <MapPin size={22} className="text-blue-600 mr-2" />
                            {property.address}, {property.city}
                        </div>
                    </div>

                    {/* Facilities Section */}
                    <section className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
                        <h2 className="text-xl font-bold mb-8 text-slate-900">Fasilitas</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-y-8 gap-x-4">
                            {property.facilities && property.facilities.length > 0 ? (
                                property.facilities.map((facility, idx) => (
                                    <FacilityItem key={idx} icon={<ShieldCheck size={20} />} label={facility.name} />
                                ))
                            ) : (
                                <p className="text-slate-400 col-span-full text-center">Belum ada fasilitas yang ditambahkan</p>
                            )}
                        </div>
                    </section>

                    {/* Reviews Section */}
                    <section className="space-y-8">
                        <ReviewSection residenceId={id} />
                    </section>

                    {/* Room Types Section */}
                    <section className="space-y-8">
                        <h2 className="text-xl font-bold text-slate-900">Info Kamar</h2>
                        <RoomCard
                            title={property.category === 'KOS' ? 'Kamar Standar' : 'Unit Standar'}
                            price={`Rp ${formatPrice(property.price)}`}
                            size={property.stock ? `${property.stock} kamar tersedia` : "Hubungi untuk detail"}
                            genderType={property.genderType}
                            whatsapp={whatsappNumber}
                            onBooking={handleBooking}
                        />
                    </section>
                </div>

                {/* Sidebar - Booking */}
                <div className="relative">
                    <div className="sticky top-10 space-y-6">
                        <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-sm space-y-6">
                            <div className="space-y-1">
                                <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">Mulai dari</p>
                                <h3 className="text-3xl font-black text-blue-600">
                                    Rp {formatPrice(property.price)}
                                    <span className="text-sm text-slate-400 font-medium tracking-normal lowercase">/bulan</span>
                                </h3>
                            </div>
                            {/* Tombol WhatsApp dengan link yang sudah diformat */}
                            <a
                                href={whatsappLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full flex items-center justify-center gap-3 bg-green-500 text-white py-4 rounded-2xl font-bold hover:bg-green-600 transition-all shadow-lg shadow-green-100 active:scale-[0.98]"
                            >
                                <MessageCircle size={22} /> Hubungi via WhatsApp
                            </a>
                            <button
                                onClick={handleBooking}
                                className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-2xl font-bold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg shadow-blue-200 active:scale-[0.98]"
                            >
                                <CreditCard size={22} /> Booking Sekarang
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* REKOMENDASI PROPERTI */}
            {recommendations.length > 0 && (
                <div className="max-w-7xl mx-auto px-6 mt-16">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-slate-900">Rekomendasi Properti Lainnya</h2>
                            <p className="text-slate-500 text-sm mt-1">Hunian menarik yang mungkin Anda suka</p>
                        </div>
                    </div>

                    {isLoadingRec ? (
                        <div className="flex justify-center py-12">
                            <Loader2 className="animate-spin text-blue-600 text-4xl" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {recommendations.map((rec) => {
                                const recRating = getAverageRating(rec.reviews || []);
                                const recImage = rec.images?.[0]?.url || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070&auto=format&fit=crop";
                                return (
                                    <div
                                        key={rec.id}
                                        onClick={() => navigate(`/detail-property/${rec.category === 'KOS' ? 'kost' : 'apartment'}/${rec.id}`)}
                                        className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer"
                                    >
                                        <div className="relative h-48 overflow-hidden">
                                            <img
                                                src={recImage}
                                                alt={rec.title}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute top-3 left-3">
                                                <span className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-[10px] font-bold text-slate-700">
                                                    {rec.category === 'KOS' ? 'Kos-Kosan' : 'Apartemen'}
                                                </span>
                                            </div>
                                            <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm px-2 py-1 rounded-lg">
                                                <div className="flex items-center gap-1">
                                                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                                    <span className="text-white text-xs font-bold">{recRating}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1">
                                                {rec.title}
                                            </h3>
                                            <div className="flex items-center gap-1 text-slate-400 text-xs mt-1">
                                                <MapPin size={12} />
                                                <span>{rec.city}</span>
                                            </div>
                                            <div className="mt-3">
                                                <p className="text-blue-600 font-bold">
                                                    Rp {formatPrice(rec.price)}
                                                    <span className="text-xs text-slate-400 font-normal">/bulan</span>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

// Tambahkan komponen ChevronRight
function ChevronRight(props) {
    return (
        <svg {...props} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
    );
}

function FacilityItem({ icon, label }) {
    return (
        <div className="flex items-center gap-3 text-slate-600 font-bold text-[13px]">
            <div className="text-blue-500 bg-blue-50 p-2 rounded-xl">{icon}</div>
            {label}
        </div>
    );
}

function RoomCard({ title, price, size, genderType, whatsapp, onBooking }) {
    const getGenderLabel = (gender) => {
        switch (gender) {
            case 'PRIA': return 'Khusus Pria';
            case 'WANITA': return 'Khusus Wanita';
            default: return 'Campur/Campuran';
        }
    };

    // Link WhatsApp untuk RoomCard
    const roomWhatsappLink = `https://wa.me/${whatsapp}?text=Halo%2C%20saya%20tertarik%20dengan%20${encodeURIComponent(title)}%20yang%20Anda%20kelola.%20Apakah%20masih%20tersedia%3F`;

    return (
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-6 flex flex-col md:flex-row gap-8 items-center hover:shadow-lg transition-all">
            <div className="w-full md:w-72 h-48 rounded-[1.5rem] overflow-hidden bg-slate-100 flex-shrink-0 relative">
                <img src="https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af" className="w-full h-full object-cover" alt="Room" />
            </div>
            <div className="flex-1 w-full space-y-6">
                <div className="flex justify-between items-start flex-wrap gap-4">
                    <div>
                        <h4 className="text-2xl font-black text-slate-900">{title}</h4>
                        <div className="flex flex-wrap gap-2 mt-2">
                            <span className="text-[10px] bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg font-black text-slate-500 uppercase">
                                {getGenderLabel(genderType)}
                            </span>
                            <span className="text-[10px] bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg font-black text-slate-500 uppercase">
                                {size}
                            </span>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400 font-black uppercase">Mulai dari</p>
                        <p className="text-xl font-black text-slate-900">{price}<span className="text-xs font-medium tracking-normal lowercase">/bulan</span></p>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <a
                        href={roomWhatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 bg-blue-100/50 text-blue-700 py-3.5 rounded-2xl font-black text-sm hover:bg-blue-100 transition-all active:scale-95"
                    >
                        <MessageCircle size={18} /> WhatsApp
                    </a>
                    <button
                        onClick={onBooking}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white py-3.5 rounded-2xl font-black text-sm hover:bg-blue-700 transition-all shadow-md active:scale-95 shadow-blue-100"
                    >
                        <CreditCard size={18} /> Booking Sekarang
                    </button>
                </div>
            </div>
        </div>
    );
}