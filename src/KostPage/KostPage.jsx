import React, { useState, useMemo, useEffect } from 'react';
import {
    MapPin, Star, Search, Heart, Navigation, Loader2, X,
    ChevronRight, History, Command
} from 'lucide-react';
import Sidebar from '../Sidebar/sidebar';
import { useNavigate } from 'react-router-dom';

// --- Pure Utility: Hitung Jarak ---
const getDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

export default function KostPage() {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [userLoc, setUserLoc] = useState(null);
    const [loadingLoc, setLoadingLoc] = useState(false);
    const [allProperties, setAllProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [facilitiesMap, setFacilitiesMap] = useState({});

    // Fetch properties dari backend
    useEffect(() => {
        fetchProperties();
    }, []);

    const fetchProperties = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/residences', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const properties = data.data || [];
                // Filter hanya KOS
                const kostProperties = properties.filter(p => p.category === 'KOS');

                // Ambil rating untuk setiap properti
                const propertiesWithRatings = await Promise.all(
                    kostProperties.map(async (property) => {
                        try {
                            const reviewResponse = await fetch(`/api/reviews/residence/${property.id}`, {
                                headers: {
                                    'Authorization': `Bearer ${token}`
                                }
                            });

                            if (reviewResponse.ok) {
                                const reviewData = await reviewResponse.json();
                                const reviews = reviewData.data || [];
                                const totalReviews = reviews.length;
                                // Hapus .toFixed(1) di sini, simpan sebagai number
                                const averageRating = totalReviews > 0
                                    ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / totalReviews)
                                    : 0;

                                return {
                                    ...property,
                                    reviews: reviews,
                                    averageRating: averageRating,
                                    totalReviews: totalReviews
                                };
                            }
                        } catch (err) {
                            console.error(`Error fetching reviews for ${property.id}:`, err);
                        }
                        return {
                            ...property,
                            reviews: [],
                            averageRating: 0,
                            totalReviews: 0
                        };
                    })
                );

                setAllProperties(propertiesWithRatings);

                // Kumpulkan facilities untuk mapping
                const facilitiesMapData = {};
                properties.forEach(prop => {
                    if (prop.facilities) {
                        prop.facilities.forEach(fac => {
                            facilitiesMapData[fac.id] = fac.name;
                        });
                    }
                });
                setFacilitiesMap(facilitiesMapData);
            } else {
                console.error("Failed to fetch properties");
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Konversi gender type ke kategori filter
    const getGenderCategory = (genderType) => {
        switch (genderType) {
            case 'PRIA':
                return 'Putra';
            case 'WANITA':
                return 'Putri';
            default:
                return 'Campur';
        }
    };

    const displayData = useMemo(() => {
        let filtered = [...allProperties];

        // Filter berdasarkan search
        if (searchTerm) {
            filtered = filtered.filter(k =>
                k.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                k.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                k.address?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Filter berdasarkan kategori gender
        if (categoryFilter !== "All") {
            filtered = filtered.filter(k => {
                const genderCat = getGenderCategory(k.genderType);
                return genderCat === categoryFilter;
            });
        }

        // Tambahkan distance jika ada userLoc
        const withDistance = filtered.map(k => userLoc ? {
            ...k,
            distance: getDistance(userLoc.lat, userLoc.lng, k.lat || -6.2, k.lng || 106.8)
        } : k);

        // Sort by distance jika ada userLoc
        if (userLoc) {
            withDistance.sort((a, b) => a.distance - b.distance);
        }

        return withDistance;
    }, [searchTerm, categoryFilter, userLoc, allProperties]);

    const handleLocation = () => {
        if (userLoc) return setUserLoc(null);
        setLoadingLoc(true);
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
                setLoadingLoc(false);
            },
            () => {
                setLoadingLoc(false);
                alert("Mohon aktifkan GPS untuk mencari kost terdekat.");
            }
        );
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    // Ambil rating dari property dan format dengan 1 desimal (5 -> 5.0)
    const getRating = (property) => {
        if (property.averageRating !== undefined && property.averageRating !== null) {
            // Selalu tampilkan dengan 1 desimal
            return property.averageRating.toFixed(1);
        }
        return "0.0";
    };

    if (isLoading) {
        return (
            <div className="flex h-screen bg-[#F8FAFC] overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="animate-spin text-[#3F72AF] text-5xl mx-auto mb-4" />
                        <p className="text-slate-600 font-medium">Memuat data kost...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-[#F8FAFC] overflow-hidden relative">
            {/* Dekorasi Background */}
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-[#3F72AF]/5 rounded-full blur-[120px] pointer-events-none" />
            <div className="absolute bottom-[-10%] left-[20%] w-[400px] h-[400px] bg-[#112D4E]/5 rounded-full blur-[100px] pointer-events-none" />

            <Sidebar />

            <div className="flex-1 overflow-y-auto px-10 py-14 scroll-smooth relative z-10">
                <div className="max-w-7xl mx-auto">

                    {/* Header */}
                    <div className="mb-12">
                        <h1 className="text-6xl font-black text-[#112D4E] tracking-tighter mb-3 leading-tight">
                            Premium <span className="text-transparent bg-clip-text bg-gradient-to-br from-[#112D4E] to-[#3F72AF]">Living</span>
                        </h1>
                    </div>

                    {/* 1. SEARCH BAR (Terpisah - Full Width) */}
                    <div className="relative z-30 mb-8">
                        <div className={`flex items-center p-2 bg-white rounded-[28px] transition-all duration-500 border ${isSearchFocused ? 'border-[#3F72AF] shadow-[0_20px_40px_-15px_rgba(63,114,175,0.1)]' : 'border-slate-100 shadow-sm'}`}>
                            <div className="flex-grow flex items-center pl-5">
                                <Search className={`transition-colors duration-300 ${isSearchFocused ? 'text-[#3F72AF]' : 'text-slate-300'}`} size={22} />
                                <input
                                    type="text"
                                    placeholder="Cari area, nama kost, atau alamat..."
                                    className="w-full pl-4 py-4 bg-transparent focus:outline-none text-[#112D4E] font-bold text-xl placeholder:text-slate-200"
                                    onFocus={() => setIsSearchFocused(true)}
                                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                                {searchTerm && (
                                    <button onClick={() => setSearchTerm("")} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 mr-2 transition-all">
                                        <X size={20} />
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Dropdown Populer saat Focus */}
                        {isSearchFocused && !searchTerm && (
                            <div className="absolute top-full left-0 right-0 mt-3 p-8 bg-white rounded-[32px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] border border-slate-50 animate-in fade-in slide-in-from-top-2 duration-300">
                                <h4 className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-5"><History size={14} /> Populer</h4>
                                <div className="flex flex-wrap gap-2">
                                    {["Alam Sutera", "Grogol", "Kemang", "BSD City", "Jakarta", "Surabaya", "Bandung"].map(area => (
                                        <button key={area} onClick={() => setSearchTerm(area)} className="px-6 py-3 bg-slate-50 hover:bg-[#3F72AF] hover:text-white text-[#112D4E] rounded-2xl text-sm font-bold transition-all">{area}</button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-14">

                        <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 w-full py-1">
                            {["All", "Putra", "Putri", "Campur"].map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setCategoryFilter(cat)}
                                    className={`px-8 py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 border whitespace-nowrap ${categoryFilter === cat
                                        ? 'bg-[#112D4E] border-[#112D4E] text-white shadow-xl scale-105'
                                        : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'
                                        }`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>
                        {/* Location Button */}
                        <div className="flex items-center gap-3 w-full lg:w-auto">
                            <button
                                onClick={handleLocation}
                                className={`flex-grow lg:flex-none flex items-center justify-center gap-3 px-10 py-4 rounded-[22px] font-black text-[11px] uppercase tracking-widest transition-all duration-500 whitespace-nowrap ${userLoc ? 'bg-[#3F72AF] text-white shadow-lg' : 'bg-white border border-slate-100 text-[#112D4E] hover:border-[#3F72AF]'}`}
                            >
                                {loadingLoc ? <Loader2 size={16} className="animate-spin" /> : <Navigation size={16} className={userLoc ? "fill-white" : ""} />}
                                <span>{userLoc ? "Nearby Active" : "Find Near Me"}</span>
                            </button>
                        </div>
                    </div>

                    {/* GRID CARDS */}
                    {displayData.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                            {displayData.map((kost) => {
                                const rating = getRating(kost);
                                const imageUrl = kost.images && kost.images.length > 0 ? kost.images[0].url : "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?q=80&w=2070&auto=format&fit=crop";
                                const genderCat = getGenderCategory(kost.genderType);

                                return (
                                    <div
                                        key={kost.id}
                                        onClick={() => navigate(`/detail-property/kost/${kost.id}`)}
                                        className="group bg-white rounded-[44px] p-5 border border-slate-100/80 hover:shadow-[0_40px_80px_-20px_rgba(17,45,78,0.15)] transition-all duration-700 cursor-pointer"
                                    >
                                        <div className="relative aspect-square overflow-hidden rounded-[32px] mb-6">
                                            <img src={imageUrl} alt={kost.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />

                                            <div className="absolute top-5 left-5">
                                                <div className="bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black text-[#112D4E] shadow-sm uppercase tracking-wider">
                                                    {genderCat}
                                                </div>
                                            </div>

                                            {kost.distance !== undefined && (
                                                <div className="absolute bottom-5 right-5">
                                                    <div className="bg-[#112D4E]/80 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-xl text-[10px] font-bold flex items-center gap-2 shadow-xl">
                                                        <Navigation size={10} className="fill-white" />
                                                        {kost.distance.toFixed(1)} KM
                                                    </div>
                                                </div>
                                            )}

                                            <button
                                                onClick={(e) => e.stopPropagation()}
                                                className="absolute top-5 right-5 p-3.5 bg-white/20 backdrop-blur-md hover:bg-white rounded-full text-white hover:text-red-500 transition-all border border-white/30"
                                            >
                                                <Heart size={18} />
                                            </button>
                                        </div>

                                        <div className="px-2 pb-2">
                                            <div className="flex justify-between items-start mb-3 gap-4">
                                                <h3 className="text-2xl font-black text-[#112D4E] tracking-tight line-clamp-1">{kost.title}</h3>
                                                <div className="flex items-center gap-1.5 bg-amber-50 px-2.5 py-1.5 rounded-xl border border-amber-100">
                                                    <Star size={14} className="text-amber-500 fill-amber-500" />
                                                    <span className="text-amber-700 font-black text-[11px]">{rating}</span>
                                                </div>
                                            </div>

                                            <p className="text-slate-400 font-semibold text-sm mb-8 flex items-center gap-2 italic">
                                                <MapPin size={16} className="text-[#3F72AF]" /> {kost.city}, {kost.address?.substring(0, 30)}
                                            </p>

                                            <div className="flex items-center justify-between border-t border-slate-50 pt-6">
                                                <div>
                                                    <span className="text-[10px] text-slate-300 font-black uppercase tracking-[0.2em] block mb-1">Monthly</span>
                                                    <span className="text-2xl font-black text-[#112D4E]">Rp {formatPrice(kost.price)}</span>
                                                </div>
                                                <button className="h-14 w-14 bg-slate-50 hover:bg-[#112D4E] hover:text-white rounded-[20px] transition-all flex items-center justify-center">
                                                    <ChevronRight size={24} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-40 bg-white/50 backdrop-blur-sm rounded-[60px] border-2 border-dashed border-slate-200 text-slate-400 font-medium italic">
                            {isLoading ? "Memuat data..." : "Data tidak ditemukan. Silakan coba kata kunci lain."}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}