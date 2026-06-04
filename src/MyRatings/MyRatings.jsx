import React, { useState, useEffect } from "react";
import {
    Star, Building, MapPin, DollarSign, Calendar, Users,
    TrendingUp, Award, MessageCircle, ChevronRight,
    Loader2, RefreshCw, Filter, X, Smile, Meh, Frown, Home,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../Sidebar/sidebar";
import Footer from "../Footer/footer";

export default function MyRatings() {
    const navigate = useNavigate();
    const [residences, setResidences] = useState([]);
    const [kosts, setKosts] = useState([]);
    const [apartments, setApartments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedFilter, setSelectedFilter] = useState("all");
    const [sortBy, setSortBy] = useState("rating");
    const [activeTab, setActiveTab] = useState("all"); // all, kost, apartment

    useEffect(() => {
        fetchMyResidences();
    }, []);

    const fetchMyResidences = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');

            // Ambil semua properti milik owner
            const response = await fetch('/api/residences/my-residences', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                const myProperties = data.data || [];

                // Ambil rating untuk setiap properti
                const propertiesWithRatings = await Promise.all(
                    myProperties.map(async (property) => {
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

                                // Hitung distribusi rating
                                const ratingDistribution = {
                                    5: reviews.filter(r => r.rating === 5).length,
                                    4: reviews.filter(r => r.rating === 4).length,
                                    3: reviews.filter(r => r.rating === 3).length,
                                    2: reviews.filter(r => r.rating === 2).length,
                                    1: reviews.filter(r => r.rating === 1).length,
                                };

                                return {
                                    ...property,
                                    reviews: reviews,
                                    averageRating: parseFloat(averageRating),
                                    totalReviews: totalReviews,
                                    ratingDistribution: ratingDistribution
                                };
                            }
                        } catch (err) {
                            console.error(`Error fetching reviews for ${property.id}:`, err);
                        }
                        return {
                            ...property,
                            reviews: [],
                            averageRating: 0,
                            totalReviews: 0,
                            ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
                        };
                    })
                );

                // Pisahkan berdasarkan kategori
                const kostProperties = propertiesWithRatings.filter(p => p.category === 'KOS');
                const apartmentProperties = propertiesWithRatings.filter(p => p.category === 'APARTEMEN');

                setKosts(kostProperties);
                setApartments(apartmentProperties);
                setResidences(propertiesWithRatings);
            } else {
                console.error("Failed to fetch properties");
            }
        } catch (error) {
            console.error("Error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const getRatingIcon = (rating) => {
        if (rating >= 4.5) return <Trophy className="text-yellow-500" size={20} />;
        if (rating >= 4) return <Award className="text-blue-500" size={20} />;
        if (rating >= 3) return <Smile className="text-green-500" size={20} />;
        if (rating >= 2) return <Meh className="text-orange-500" size={20} />;
        return <Frown className="text-red-500" size={20} />;
    };

    const getRatingColor = (rating) => {
        if (rating >= 4.5) return "text-yellow-500";
        if (rating >= 4) return "text-blue-500";
        if (rating >= 3) return "text-green-500";
        if (rating >= 2) return "text-orange-500";
        return "text-red-500";
    };

    const getRatingText = (rating) => {
        if (rating >= 4.5) return "Excellent";
        if (rating >= 4) return "Very Good";
        if (rating >= 3) return "Good";
        if (rating >= 2) return "Average";
        return "Poor";
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    const getFilteredResidences = () => {
        let dataToFilter = residences;

        // Filter berdasarkan tab
        if (activeTab === "kost") {
            dataToFilter = kosts;
        } else if (activeTab === "apartment") {
            dataToFilter = apartments;
        }

        let filtered = [...dataToFilter];

        if (selectedFilter !== "all") {
            if (selectedFilter === "no-reviews") {
                filtered = filtered.filter(r => r.totalReviews === 0);
            } else if (selectedFilter === "has-reviews") {
                filtered = filtered.filter(r => r.totalReviews > 0);
            } else if (selectedFilter === "excellent") {
                filtered = filtered.filter(r => r.averageRating >= 4.5);
            } else if (selectedFilter === "good") {
                filtered = filtered.filter(r => r.averageRating >= 4 && r.averageRating < 4.5);
            } else if (selectedFilter === "average") {
                filtered = filtered.filter(r => r.averageRating >= 3 && r.averageRating < 4);
            } else if (selectedFilter === "poor") {
                filtered = filtered.filter(r => r.averageRating < 3 && r.averageRating > 0);
            }
        }

        if (sortBy === "rating") {
            filtered.sort((a, b) => b.averageRating - a.averageRating);
        } else if (sortBy === "reviews") {
            filtered.sort((a, b) => b.totalReviews - a.totalReviews);
        } else if (sortBy === "name") {
            filtered.sort((a, b) => a.title.localeCompare(b.title));
        }

        return filtered;
    };

    const getStatistics = () => {
        const totalProperties = residences.length;
        const totalKosts = kosts.length;
        const totalApartments = apartments.length;
        const totalReviews = residences.reduce((sum, r) => sum + r.totalReviews, 0);
        const avgRating = residences.length > 0
            ? (residences.reduce((sum, r) => sum + r.averageRating, 0) / residences.length).toFixed(1)
            : 0;
        const propertiesWithReviews = residences.filter(r => r.totalReviews > 0).length;

        return { totalProperties, totalKosts, totalApartments, totalReviews, avgRating, propertiesWithReviews };
    };

    if (isLoading) {
        return (
            <div className="flex h-screen w-full bg-gradient-to-br from-slate-50 to-slate-100 text-slate-900 font-sans overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <Loader2 className="animate-spin text-indigo-600 text-5xl mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Memuat data rating properti...</p>
                    </div>
                </div>
            </div>
        );
    }

    const filteredResidences = getFilteredResidences();
    const stats = getStatistics();

    return (
        <div className="flex h-screen w-full bg-gradient-to-br from-slate-50 via-white to-slate-50 text-slate-900 font-sans overflow-hidden">
            <Sidebar />

            <div className="flex-1 overflow-y-auto">
                <div className="px-8 py-8 lg:px-12 lg:py-10">
                    {/* Header Section */}
                    <div className="mb-8">
                        <div className="flex items-center gap-3 mb-2">
                            <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg">
                                <Star className="text-white" size={24} />
                            </div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">
                                Rating Properti Saya
                            </h1>
                        </div>
                        <p className="text-slate-500 ml-1">
                            Pantau performa dan ulasan dari kost-kostan dan apartemen yang Anda kelola
                        </p>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5 mb-8">
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-indigo-50 rounded-xl group-hover:bg-indigo-100 transition-colors">
                                    <Building className="text-indigo-600" size={20} />
                                </div>
                                <TrendingUp className="text-slate-300" size={16} />
                            </div>
                            <p className="text-2xl font-bold text-slate-800">{stats.totalProperties}</p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Total Properti</p>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-green-50 rounded-xl group-hover:bg-green-100 transition-colors">
                                    <Home className="text-green-600" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-slate-800">{stats.totalKosts}</p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Kos-Kosan</p>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
                                    <Building className="text-blue-600" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-slate-800">{stats.totalApartments}</p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Apartemen</p>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-yellow-50 rounded-xl group-hover:bg-yellow-100 transition-colors">
                                    <Star className="text-yellow-600" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-slate-800">{stats.avgRating}</p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Rata-rata Rating</p>
                        </div>

                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
                            <div className="flex items-center justify-between mb-3">
                                <div className="p-2 bg-purple-50 rounded-xl group-hover:bg-purple-100 transition-colors">
                                    <MessageCircle className="text-purple-600" size={20} />
                                </div>
                            </div>
                            <p className="text-2xl font-bold text-slate-800">{stats.totalReviews}</p>
                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">Total Ulasan</p>
                        </div>
                    </div>

                    {/* Tab Navigation */}
                    <div className="flex gap-2 mb-6 border-b border-slate-200">
                        <button
                            onClick={() => setActiveTab("all")}
                            className={`px-6 py-3 text-sm font-semibold transition-all relative ${activeTab === "all"
                                ? "text-indigo-600"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Semua Properti
                            {activeTab === "all" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab("kost")}
                            className={`px-6 py-3 text-sm font-semibold transition-all relative ${activeTab === "kost"
                                ? "text-indigo-600"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Kos-Kosan ({stats.totalKosts})
                            {activeTab === "kost" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                            )}
                        </button>
                        <button
                            onClick={() => setActiveTab("apartment")}
                            className={`px-6 py-3 text-sm font-semibold transition-all relative ${activeTab === "apartment"
                                ? "text-indigo-600"
                                : "text-slate-500 hover:text-slate-700"
                                }`}
                        >
                            Apartemen ({stats.totalApartments})
                            {activeTab === "apartment" && (
                                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                            )}
                        </button>
                    </div>

                    {/* Filter and Sort Bar */}
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-6">
                        <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedFilter("all")}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedFilter === "all"
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    Semua
                                </button>
                                <button
                                    onClick={() => setSelectedFilter("has-reviews")}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedFilter === "has-reviews"
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    Sudah Direview
                                </button>
                                <button
                                    onClick={() => setSelectedFilter("no-reviews")}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedFilter === "no-reviews"
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    Belum Direview
                                </button>
                                <button
                                    onClick={() => setSelectedFilter("excellent")}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedFilter === "excellent"
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    ⭐ Excellent (4.5+)
                                </button>
                                <button
                                    onClick={() => setSelectedFilter("good")}
                                    className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${selectedFilter === "good"
                                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}
                                >
                                    👍 Good (4.0+)
                                </button>
                            </div>

                            <div className="flex gap-2">
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="rating">Urutkan: Rating Tertinggi</option>
                                    <option value="reviews">Urutkan: Ulasan Terbanyak</option>
                                    <option value="name">Urutkan: Nama A-Z</option>
                                </select>
                                <button
                                    onClick={fetchMyResidences}
                                    className="p-2 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors"
                                >
                                    <RefreshCw size={18} className="text-slate-500" />
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Properties Grid */}
                    {filteredResidences.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredResidences.map((residence) => (
                                <RatingCard
                                    key={residence.id}
                                    residence={residence}
                                    formatPrice={formatPrice}
                                    getRatingIcon={getRatingIcon}
                                    getRatingColor={getRatingColor}
                                    getRatingText={getRatingText}
                                    navigate={navigate}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
                            <div className="inline-flex p-4 bg-slate-50 rounded-full mb-4">
                                <Star className="text-slate-300 text-4xl" size={48} />
                            </div>
                            <h3 className="text-xl font-semibold text-slate-700 mb-2">Belum Ada Data Rating</h3>
                            <p className="text-slate-400">
                                {activeTab === "kost"
                                    ? "Anda belum memiliki kost-kostan"
                                    : activeTab === "apartment"
                                        ? "Anda belum memiliki apartemen"
                                        : "Anda belum memiliki properti atau belum ada ulasan"}
                            </p>
                        </div>
                    )}
                </div>

                <Footer />
            </div>
        </div>
    );
}

// Component Card untuk menampilkan rating properti
function RatingCard({ residence, formatPrice, getRatingIcon, getRatingColor, getRatingText, navigate }) {
    const [expanded, setExpanded] = useState(false);

    const getCategoryIcon = () => {
        if (residence.category === 'KOS') {
            return <Home size={14} className="text-green-600" />;
        }
        return <Building size={14} className="text-blue-600" />;
    };

    const getCategoryBadge = () => {
        if (residence.category === 'KOS') {
            return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">Kos-Kosan</span>;
        }
        return <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">Apartemen</span>;
    };

    return (
        <div className="group bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-xl transition-all duration-300 overflow-hidden">
            {/* Image Section */}
            <div className="relative h-48 overflow-hidden">
                <img
                    src={residence.images?.[0]?.url || "https://via.placeholder.com/400x300?text=No+Image"}
                    alt={residence.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                {/* Category Badge */}
                <div className="absolute top-3 right-3">
                    {getCategoryBadge()}
                </div>

                {/* Rating Badge Large */}
                <div className="absolute bottom-3 left-3 right-3">
                    <div className="bg-white/95 backdrop-blur-sm rounded-xl p-3 shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className={`${getRatingColor(residence.averageRating)}`}>
                                    {getRatingIcon(residence.averageRating)}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1">
                                        <span className={`text-2xl font-bold ${getRatingColor(residence.averageRating)}`}>
                                            {residence.averageRating || 0}
                                        </span>
                                        <span className="text-slate-400 text-sm">/5</span>
                                    </div>
                                    <p className="text-xs text-slate-500 font-medium">
                                        {getRatingText(residence.averageRating)}
                                    </p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-semibold text-slate-700">
                                    {residence.totalReviews} Ulasan
                                </p>
                                <p className="text-xs text-slate-400">
                                    dari pengguna
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-5">
                <div className="flex items-center gap-2 mb-2">
                    {getCategoryIcon()}
                    <h3 className="text-lg font-bold text-slate-800 line-clamp-1">
                        {residence.title}
                    </h3>
                </div>
                <div className="flex items-center gap-2 text-slate-400 text-sm mb-3">
                    <MapPin size={14} />
                    <span>{residence.city}</span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                    <DollarSign size={14} />
                    <span>Rp {formatPrice(residence.price)}/bulan</span>
                </div>

                {/* Rating Distribution */}
                {residence.totalReviews > 0 && (
                    <div className="mb-4 p-3 bg-slate-50 rounded-xl">
                        <p className="text-xs font-semibold text-slate-500 mb-2">Distribusi Rating</p>
                        <div className="space-y-1.5">
                            {[5, 4, 3, 2, 1].map((star) => {
                                const count = residence.ratingDistribution?.[star] || 0;
                                const percentage = residence.totalReviews > 0 ? (count / residence.totalReviews) * 100 : 0;
                                return (
                                    <div key={star} className="flex items-center gap-2">
                                        <div className="flex items-center gap-1 w-12">
                                            <Star size={12} className="fill-yellow-400 text-yellow-400" />
                                            <span className="text-xs font-medium text-slate-600">{star}</span>
                                        </div>
                                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-slate-500 w-8">{count}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Recent Reviews Preview */}
                {residence.reviews && residence.reviews.length > 0 && (
                    <div className="mb-4">
                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
                        >
                            <MessageCircle size={12} />
                            <span>Lihat ulasan terbaru</span>
                            <ChevronRight size={12} className={`transition-transform ${expanded ? "rotate-90" : ""}`} />
                        </button>

                        {expanded && (
                            <div className="mt-3 space-y-3 max-h-64 overflow-y-auto">
                                {residence.reviews.slice(0, 3).map((review, idx) => (
                                    <div key={idx} className="p-3 bg-slate-50 rounded-xl">
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="flex">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star
                                                        key={i}
                                                        size={12}
                                                        className={i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-slate-200"}
                                                    />
                                                ))}
                                            </div>
                                            <span className="text-xs text-slate-400">
                                                {new Date(review.createdAt).toLocaleDateString('id-ID')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-600 line-clamp-2">{review.comment}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-3 border-t border-slate-100">
                    <button
                        onClick={() => navigate(`/detail-property/${residence.category === 'KOS' ? 'kost' : 'apartment'}/${residence.id}`)}
                        className="flex-1 py-2 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition-colors shadow-sm"
                    >
                        Lihat Detail
                    </button>
                    <button
                        onClick={() => navigate(`/edit-residence/${residence.id}`)}
                        className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-100 transition-colors"
                    >
                        Edit
                    </button>
                </div>
            </div>
        </div>
    );
}

// Trophy Icon Component
function Trophy(props) {
    return (
        <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
        </svg>
    );
}