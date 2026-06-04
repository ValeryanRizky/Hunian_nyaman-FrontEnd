import React, { useState, useEffect } from "react";
import { MapPin, Calendar, Home, SlidersHorizontal, ChevronRight, Heart, Star, Loader2, X, Filter, DollarSign, Users, Building } from "lucide-react";
import Sidebar from "./Sidebar/sidebar";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer/footer";

export default function Dashboard() {
    const navigate = useNavigate();
    const [apartments, setApartments] = useState([]);
    const [kosts, setKosts] = useState([]);
    const [allProperties, setAllProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showFilters, setShowFilters] = useState(false);
    const [filters, setFilters] = useState({
        city: "",
        category: "",
        genderType: "",
        minPrice: "",
        maxPrice: ""
    });
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        fetchAllProperties();
    }, []);

    const fetchAllProperties = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            // KEMBALI KE ENDPOINT SEMULA
            const response = await fetch('/api/residences', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const properties = data.data || [];
                console.log("Properties from API:", properties);

                // Ambil rating untuk setiap property
                const propertiesWithRatings = await Promise.all(
                    properties.map(async (property) => {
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
                                const averageRating = totalReviews > 0
                                    ? (reviews.reduce((sum, rev) => sum + rev.rating, 0) / totalReviews).toFixed(1)
                                    : 0;

                                return {
                                    ...property,
                                    averageRating: averageRating,
                                    totalReviews: totalReviews
                                };
                            }
                        } catch (err) {
                            console.error(`Error fetching reviews for ${property.id}:`, err);
                        }
                        return {
                            ...property,
                            averageRating: 0,
                            totalReviews: 0
                        };
                    })
                );

                console.log("Properties with ratings:", propertiesWithRatings);
                setAllProperties(propertiesWithRatings);
                applyFiltersAndSearch(propertiesWithRatings, filters, searchQuery);
            } else {
                console.error("Failed to fetch properties");
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const applyFiltersAndSearch = (properties, currentFilters, search) => {
        let filtered = [...properties];

        if (currentFilters.city) {
            filtered = filtered.filter(p =>
                p.city?.toLowerCase().includes(currentFilters.city.toLowerCase())
            );
        }

        if (currentFilters.category) {
            filtered = filtered.filter(p => p.category === currentFilters.category);
        }

        if (currentFilters.genderType) {
            filtered = filtered.filter(p => p.genderType === currentFilters.genderType);
        }

        if (currentFilters.minPrice) {
            filtered = filtered.filter(p => p.price >= parseInt(currentFilters.minPrice));
        }

        if (currentFilters.maxPrice) {
            filtered = filtered.filter(p => p.price <= parseInt(currentFilters.maxPrice));
        }

        if (search) {
            filtered = filtered.filter(p =>
                p.title?.toLowerCase().includes(search.toLowerCase()) ||
                p.city?.toLowerCase().includes(search.toLowerCase()) ||
                p.address?.toLowerCase().includes(search.toLowerCase())
            );
        }

        const apts = filtered.filter(p => p.category === 'APARTEMEN');
        const kostsData = filtered.filter(p => p.category === 'KOS');

        setApartments(apts);
        setKosts(kostsData);
    };

    const handleSearch = () => {
        applyFiltersAndSearch(allProperties, filters, searchQuery);
    };

    const handleFilterChange = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        applyFiltersAndSearch(allProperties, newFilters, searchQuery);
    };

    const clearFilters = () => {
        setFilters({
            city: "",
            category: "",
            genderType: "",
            minPrice: "",
            maxPrice: ""
        });
        setSearchQuery("");
        applyFiltersAndSearch(allProperties, {}, "");
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    // Fungsi untuk menghitung rata-rata rating dari reviews
    const getAverageRating = (reviews) => {
        if (!reviews || reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    if (isLoading) {
        return (
            <div className="flex h-screen w-full bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="animate-spin text-blue-600 text-5xl mx-auto mb-4" />
                        <p className="text-gray-600">Memuat properti...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen w-full bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
            <Sidebar />

            <div className="flex-1 overflow-y-auto">
                <div className="px-12 py-10">
                    <header className="max-w-7xl mb-8">
                        <h2 className="text-sm uppercase tracking-[0.2em] text-blue-600 font-bold mb-5">Cari Hunian Impian</h2>

                        {/* Search Bar */}
                        <div className="flex flex-col md:flex-row gap-4 items-center mb-4">
                            <div className="flex-1 flex items-center bg-white border border-slate-100 rounded-2xl px-6 py-4 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 transition-all w-full">
                                <MapPin className="text-blue-500 mr-4" size={20} />
                                <input
                                    type="text"
                                    placeholder="Cari berdasarkan nama properti, kota, atau alamat..."
                                    className="bg-transparent outline-none w-full text-slate-700 font-medium placeholder:text-slate-400"
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        handleFilterChange('search', e.target.value);
                                    }}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => {
                                            setSearchQuery("");
                                            handleFilterChange('search', "");
                                        }}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <X size={18} />
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setShowFilters(!showFilters)}
                                    className={`flex items-center gap-2 px-6 py-4 rounded-2xl transition-all font-semibold ${showFilters
                                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                                        : "bg-white border border-slate-100 text-slate-600 hover:bg-slate-50"
                                        }`}
                                >
                                    <Filter size={18} />
                                    <span>Filter</span>
                                </button>
                                <button
                                    onClick={handleSearch}
                                    className="p-4 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                                >
                                    <SlidersHorizontal size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Filter Panel */}
                        {showFilters && (
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-6 animate-fadeIn">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-gray-900">Filter Pencarian</h3>
                                    <button onClick={clearFilters} className="text-sm text-red-500 hover:text-red-600 transition-colors">Hapus Semua Filter</button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">Kota</label>
                                        <input type="text" placeholder="Contoh: Jakarta" value={filters.city} onChange={(e) => handleFilterChange('city', e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide"><Building size={14} className="inline mr-1" /> Kategori</label>
                                        <select value={filters.category} onChange={(e) => handleFilterChange('category', e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">Semua</option>
                                            <option value="KOS">Kos-Kosan</option>
                                            <option value="APARTEMEN">Apartemen</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide"><Users size={14} className="inline mr-1" /> Tipe Hunian</label>
                                        <select value={filters.genderType} onChange={(e) => handleFilterChange('genderType', e.target.value)} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500">
                                            <option value="">Semua</option>
                                            <option value="PRIA">Khusus Pria</option>
                                            <option value="WANITA">Khusus Wanita</option>
                                            <option value="CAMPUR">Campur</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide"><DollarSign size={14} className="inline mr-1" /> Rentang Harga</label>
                                        <div className="flex gap-2">
                                            <input type="number" placeholder="Min" value={filters.minPrice} onChange={(e) => handleFilterChange('minPrice', e.target.value)} className="w-1/2 px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                                            <input type="number" placeholder="Max" value={filters.maxPrice} onChange={(e) => handleFilterChange('maxPrice', e.target.value)} className="w-1/2 px-3 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Active Filters Tags */}
                        {(filters.city || filters.category || filters.genderType || filters.minPrice || filters.maxPrice || searchQuery) && (
                            <div className="flex flex-wrap gap-2 mt-4">
                                {filters.city && <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">Kota: {filters.city}<button onClick={() => handleFilterChange('city', '')} className="hover:text-blue-900"><X size={12} /></button></span>}
                                {filters.category && <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs">Kategori: {filters.category === 'KOS' ? 'Kos-Kosan' : 'Apartemen'}<button onClick={() => handleFilterChange('category', '')} className="hover:text-green-900"><X size={12} /></button></span>}
                                {filters.genderType && <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs">Tipe: {filters.genderType === 'PRIA' ? 'Pria' : filters.genderType === 'WANITA' ? 'Wanita' : 'Campur'}<button onClick={() => handleFilterChange('genderType', '')} className="hover:text-purple-900"><X size={12} /></button></span>}
                                {(filters.minPrice || filters.maxPrice) && <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs">Harga: {filters.minPrice ? `Rp ${formatPrice(filters.minPrice)}` : '0'} - {filters.maxPrice ? `Rp ${formatPrice(filters.maxPrice)}` : '∞'}<button onClick={() => { handleFilterChange('minPrice', ''); handleFilterChange('maxPrice', ''); }} className="hover:text-orange-900"><X size={12} /></button></span>}
                                {searchQuery && <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-xs">Pencarian: {searchQuery}<button onClick={() => { setSearchQuery(""); handleFilterChange('search', ""); }} className="hover:text-gray-900"><X size={12} /></button></span>}
                                <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 underline">Bersihkan semua</button>
                            </div>
                        )}
                    </header>

                    {/* Hasil Pencarian */}
                    <div className="mb-4">
                        <p className="text-sm text-gray-500">Menampilkan {apartments.length + kosts.length} properti</p>
                    </div>

                    {/* Section Apartment */}
                    {apartments.length > 0 && (
                        <div className="mb-16">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Apartemen</h2>
                                <button onClick={() => navigate('/Apartement')} className="group flex items-center gap-2 text-sm font-bold text-blue-600">Lihat Semua <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" /></button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {apartments.slice(0, 4).map((item) => (
                                    <CardItem key={item.id} item={item} type="apartment" formatPrice={formatPrice} getAverageRating={getAverageRating} />
                                ))}
                            </div>
                        </div>
                    )}

                    {kosts.length > 0 && (
                        <div className="mb-16">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-2xl font-bold tracking-tight text-slate-900">Kos-Kosan</h2>
                                <button onClick={() => navigate('/kost')} className="group flex items-center gap-2 text-sm font-bold text-blue-600">Lihat Semua <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" /></button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                                {kosts.slice(0, 4).map((item) => (
                                    <CardItem key={item.id} item={item} type="kost" formatPrice={formatPrice} getAverageRating={getAverageRating} />
                                ))}
                            </div>
                        </div>
                    )}

                    {apartments.length === 0 && kosts.length === 0 && (
                        <div className="text-center py-20">
                            <Home className="text-gray-300 text-6xl mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-gray-700 mb-2">Tidak Ada Properti Ditemukan</h3>
                            <p className="text-gray-500">Coba ubah filter atau kata kunci pencarian Anda.</p>
                            <button onClick={clearFilters} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">Reset Filter</button>
                        </div>
                    )}
                </div>

                <Footer />
            </div>
        </div>
    );
}

function CardItem({ item, type, formatPrice, getAverageRating }) {
    const navigate = useNavigate();
    const handleNavigate = () => {
        navigate(`/detail-property/${type}/${item.id}`);
    };

    // Gunakan averageRating yang sudah diambil, atau hitung dari reviews
    const rating = item.averageRating !== undefined
        ? item.averageRating
        : getAverageRating(item.reviews || []);

    const totalReviews = item.totalReviews !== undefined
        ? item.totalReviews
        : (item._count?.reviews || 0);

    const imageUrl = item.images && item.images.length > 0 ? item.images[0].url : "https://via.placeholder.com/400x300?text=No+Image";

    return (
        <div className="group bg-white rounded-3xl p-3 shadow-sm border border-slate-50 hover:shadow-xl transition-all duration-500 cursor-pointer" onClick={handleNavigate}>
            <div className="relative w-full h-52 overflow-hidden rounded-[1.25rem] mb-4">
                <img src={imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />

                {/* Rating Badge */}
                <div className="absolute top-3 left-3 bg-white/70 backdrop-blur-md px-2.5 py-1 rounded-xl flex items-center gap-1.5 shadow-sm">
                    <Star className="text-yellow-400 fill-yellow-400" size={12} />
                    <span className="text-xs font-black text-slate-800">{rating}</span>
                    <span className="text-[10px] text-slate-500">({totalReviews})</span>
                </div>

                <button
                    onClick={(e) => { e.stopPropagation(); }}
                    className="absolute top-3 right-3 p-2 bg-white/70 backdrop-blur-md rounded-xl text-slate-400 hover:text-red-500 transition-all"
                >
                    <Heart size={18} />
                </button>

                <div className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-md px-2 py-1 rounded-lg">
                    <span className="text-white text-xs font-medium">{item.category === 'KOS' ? 'Kos-Kosan' : 'Apartemen'}</span>
                </div>
            </div>

            <div className="px-2 pb-2">
                <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">{item.title}</h3>
                <div className="flex items-center text-slate-400 mt-1 mb-4">
                    <MapPin size={14} className="mr-1" />
                    <span className="text-xs font-medium">{item.city}</span>
                </div>
                <div className="flex justify-between items-center pt-3 border-t border-slate-50">
                    <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Harga</p>
                        <p className="text-blue-600 font-black text-base">
                            Rp {formatPrice(item.price)}
                            <span className="text-[10px] text-slate-400 font-medium lowercase">/bulan</span>
                        </p>
                    </div>
                    <button className="h-10 w-10 flex items-center justify-center bg-slate-50 text-slate-900 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
}