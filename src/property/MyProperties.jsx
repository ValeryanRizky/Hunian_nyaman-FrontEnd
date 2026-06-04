import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaBuilding,
    FaMapMarkerAlt,
    FaMoneyBillWave,
    FaBed,
    FaEdit,
    FaTrash,
    FaPlus,
    FaImage,
    FaWifi,
    FaParking,
    FaSnowflake,
    FaShieldAlt,
    FaStar,
    FaEye,
    FaSpinner
} from "react-icons/fa";
import Sidebar from "../Sidebar/sidebar";
import { useNotification } from "../Notification/NotificationContext";

export default function MyProperties() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [properties, setProperties] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deleteModal, setDeleteModal] = useState(null);

    useEffect(() => {
        fetchMyProperties();
    }, []);

    const fetchMyProperties = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/residences/my-residences', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                setProperties(data.data || []);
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

    const handleDelete = async (id) => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/residences/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                showNotification("Properti berhasil dihapus!", "success");
                setProperties(properties.filter(p => p.id !== id));
                setDeleteModal(null);
            } else {
                showNotification("Gagal menghapus properti", "error");
            }
        } catch (error) {
            showNotification("Network error", "error");
        }
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('id-ID').format(price);
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'KOS':
                return <span className="bg-orange-100 text-orange-600 px-2 py-1 rounded-lg text-xs font-medium">Kos-Kosan</span>;
            case 'APARTEMEN':
                return <span className="bg-blue-100 text-blue-600 px-2 py-1 rounded-lg text-xs font-medium">Apartemen</span>;
            case 'RUMAH':
                return <span className="bg-green-100 text-green-600 px-2 py-1 rounded-lg text-xs font-medium">Rumah</span>;
            default:
                return <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-lg text-xs font-medium">{category}</span>;
        }
    };

    const getGenderIcon = (gender) => {
        switch (gender) {
            case 'PRIA':
                return <span className="text-blue-500">👨 Pria</span>;
            case 'WANITA':
                return <span className="text-pink-500">👩 Wanita</span>;
            default:
                return <span className="text-purple-500">👥 Campur</span>;
        }
    };

    const getStatusBadge = (isAvailable, stock) => {
        if (!isAvailable || stock === 0) {
            return <span className="bg-red-100 text-red-600 px-2 py-1 rounded-lg text-xs font-medium">Tersewa</span>;
        }
        return <span className="bg-green-100 text-green-600 px-2 py-1 rounded-lg text-xs font-medium">Tersedia ({stock} kamar)</span>;
    };

    if (isLoading) {
        return (
            <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100">
                <Sidebar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <FaSpinner className="animate-spin text-indigo-600 text-5xl mx-auto mb-4" />
                        <p className="text-gray-600">Memuat properti...</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
            <Sidebar />

            <div className="flex-1 overflow-y-auto">
                <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                                Properti Saya
                            </h1>
                            <p className="text-gray-500 mt-1">Kelola semua properti yang Anda miliki</p>
                        </div>
                        <button
                            onClick={() => navigate('/add-property')}
                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                        >
                            <FaPlus size={16} />
                            <span>Tambah Properti</span>
                        </button>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm">Total Properti</p>
                                    <p className="text-2xl font-bold text-gray-800">{properties.length}</p>
                                </div>
                                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                                    <FaBuilding className="text-indigo-600 text-xl" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm">Tersedia</p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {properties.filter(p => p.isAvailable && p.stock > 0).length}
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                                    <FaBed className="text-green-600 text-xl" />
                                </div>
                            </div>
                        </div>
                        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-gray-500 text-sm">Total Kamar</p>
                                    <p className="text-2xl font-bold text-gray-800">
                                        {properties.reduce((sum, p) => sum + (p.stock || 0), 0)}
                                    </p>
                                </div>
                                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                                    <FaMoneyBillWave className="text-purple-600 text-xl" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Property Grid */}
                    {properties.length === 0 ? (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <FaBuilding className="text-gray-400 text-4xl" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">Belum Ada Properti</h3>
                            <p className="text-gray-500 mb-4">Anda belum menambahkan properti apapun</p>
                            <button
                                onClick={() => navigate('/add-property')}
                                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all"
                            >
                                <FaPlus size={16} />
                                Tambah Properti Sekarang
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {properties.map((property, index) => (
                                <div
                                    key={property.id}
                                    className="group bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
                                >
                                    {/* Image */}
                                    <div className="relative h-48 overflow-hidden">
                                        {property.images && property.images.length > 0 ? (
                                            <img
                                                src={property.images[0].url}
                                                alt={property.title}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                                                <FaImage className="text-gray-400 text-5xl" />
                                            </div>
                                        )}
                                        <div className="absolute top-3 left-3">
                                            {getCategoryIcon(property.category)}
                                        </div>
                                        <div className="absolute top-3 right-3">
                                            {getStatusBadge(property.isAvailable, property.stock)}
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="p-5">
                                        <h3 className="text-lg font-bold text-gray-800 mb-2 line-clamp-1">
                                            {property.title}
                                        </h3>

                                        <div className="flex items-center gap-1 text-gray-500 text-sm mb-3">
                                            <FaMapMarkerAlt size={12} className="text-indigo-500" />
                                            <span>{property.city}</span>
                                        </div>

                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-1">
                                                <FaMoneyBillWave className="text-green-500" size={14} />
                                                <span className="font-bold text-indigo-600">
                                                    Rp {formatPrice(property.price)}
                                                </span>
                                                <span className="text-gray-400 text-xs">/bulan</span>
                                            </div>
                                            <div className="text-sm">
                                                {getGenderIcon(property.genderType)}
                                            </div>
                                        </div>

                                        {/* Facilities Preview */}
                                        {property.facilities && property.facilities.length > 0 && (
                                            <div className="flex flex-wrap gap-1 mb-4">
                                                {property.facilities.slice(0, 3).map((facility, idx) => (
                                                    <span key={idx} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                                        {facility.name}
                                                    </span>
                                                ))}
                                                {property.facilities.length > 3 && (
                                                    <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                                        +{property.facilities.length - 3}
                                                    </span>
                                                )}
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="flex gap-2 pt-3 border-t border-gray-100">
                                            <button
                                                onClick={() => navigate(`/detail-property/${property.category}/${property.id}`)}
                                                className="flex-1 flex items-center justify-center gap-2 py-2 text-indigo-600 bg-indigo-50 rounded-xl hover:bg-indigo-100 transition-colors text-sm font-medium"
                                            >
                                                <FaEye size={14} />
                                                Detail
                                            </button>
                                            <button
                                                onClick={() => navigate(`/edit-property/${property.id}`)}
                                                className="flex-1 flex items-center justify-center gap-2 py-2 text-amber-600 bg-amber-50 rounded-xl hover:bg-amber-100 transition-colors text-sm font-medium"
                                            >
                                                <FaEdit size={14} />
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => setDeleteModal(property)}
                                                className="flex items-center justify-center gap-2 py-2 px-3 text-red-600 bg-red-50 rounded-xl hover:bg-red-100 transition-colors"
                                            >
                                                <FaTrash size={14} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Delete Confirmation Modal */}
                    {deleteModal && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                            <div className="bg-white rounded-2xl max-w-md w-full p-6">
                                <div className="text-center mb-4">
                                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                        <FaTrash className="text-red-600 text-2xl" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">Hapus Properti?</h3>
                                    <p className="text-gray-600">
                                        Apakah Anda yakin ingin menghapus properti "{deleteModal.title}"?
                                        Tindakan ini tidak dapat dibatalkan.
                                    </p>
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setDeleteModal(null)}
                                        className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        onClick={() => handleDelete(deleteModal.id)}
                                        className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}