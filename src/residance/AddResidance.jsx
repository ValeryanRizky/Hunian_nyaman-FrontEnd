import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaHome,
    FaBuilding,
    FaMapMarkerAlt,
    FaImage,
    FaWifi,
    FaParking,
    FaSnowflake,
    FaShieldAlt,
    FaBath,
    FaBed,
    FaCar,
    FaMotorcycle,
    FaUtensils,
    FaArrowLeft,
    FaSpinner,
    FaTrash,
    FaPlus,
    FaCheckCircle,
    FaPhoneAlt
} from "react-icons/fa";
import { useNotification } from "../Notification/NotificationContext";

export default function AddResidence() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [isLoading, setIsLoading] = useState(false);
    const [facilities, setFacilities] = useState([]);
    const [activeCategory, setActiveCategory] = useState("KOS");
    const [isLoadingUser, setIsLoadingUser] = useState(true);

    const [formData, setFormData] = useState({
        title: "",
        description: "",
        category: "",
        price: "",
        address: "",
        city: "",
        whatsapp: "",
        instagram: "",
        genderType: "",
        stock: 1,
        facilities: []
    });

    const [selectedImages, setSelectedImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [priceDisplay, setPriceDisplay] = useState("");

    const categoryOptions = [
        {
            value: "KOS",
            label: "Kos-Kosan",
            icon: <FaHome className="text-3xl" />,
            description: "Cocok untuk pelajar & pekerja",
            bgGradient: "from-orange-500 to-red-500"
        },
        {
            value: "APARTEMEN",
            label: "Apartemen",
            icon: <FaBuilding className="text-3xl" />,
            description: "Hunian eksklusif & modern",
            bgGradient: "from-blue-500 to-indigo-500"
        }
    ];

    const genderTypes = [
        { value: "PRIA", label: "Pria"},
        { value: "WANITA", label: "Wanita" },
        { value: "CAMPUR", label: "Campur"}
    ];

    useEffect(() => {
        const getUserPhone = () => {
            try {
                // Coba ambil dari localStorage
                const userPhone = localStorage.getItem('userPhone');
                const userData = localStorage.getItem('user');

                if (userPhone) {
                    setFormData(prev => ({ ...prev, whatsapp: userPhone }));
                } else if (userData) {
                    const parsedUser = JSON.parse(userData);
                    if (parsedUser.phone) {
                        setFormData(prev => ({ ...prev, whatsapp: parsedUser.phone }));
                    }
                }
            } catch (error) {
                console.error("Error getting user phone:", error);
            } finally {
                setIsLoadingUser(false);
            }
        };

        getUserPhone();
    }, []);

    // Fetch facilities
    useEffect(() => {
        const fetchFacilities = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('/api/residences/facilities', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                if (response.ok) {
                    const data = await response.json();
                    setFacilities(data.data || []);
                } else {
                    setFacilities([
                        { id: "1", name: "AC" },
                        { id: "2", name: "WiFi" },
                        { id: "3", name: "Kamar Mandi Dalam" },
                        { id: "4", name: "Kasur" },
                        { id: "5", name: "Lemari" },
                        { id: "6", name: "Parkir Motor" },
                        { id: "7", name: "Parkir Mobil" },
                        { id: "8", name: "Dapur" },
                        { id: "9", name: "CCTV" }
                    ]);
                }
            } catch (error) {
                console.error("Error fetching facilities:", error);
                setFacilities([
                    { id: "1", name: "AC" },
                    { id: "2", name: "WiFi" },
                    { id: "3", name: "Kamar Mandi Dalam" },
                    { id: "4", name: "Kasur" },
                    { id: "5", name: "Lemari" },
                    { id: "6", name: "Parkir Motor" },
                    { id: "7", name: "Parkir Mobil" },
                    { id: "8", name: "Dapur" },
                    { id: "9", name: "CCTV" }
                ]);
            }
        };

        fetchFacilities();
    }, []);

    const formatRupiah = (number) => {
        if (!number) return "";
        return new Intl.NumberFormat('id-ID').format(number);
    };

    const handlePriceChange = (e) => {
        let value = e.target.value;
        let numericValue = value.replace(/[^0-9]/g, "");
        if (numericValue) {
            setPriceDisplay(formatRupiah(numericValue));
            setFormData(prev => ({ ...prev, price: numericValue }));
        } else {
            setPriceDisplay("");
            setFormData(prev => ({ ...prev, price: "" }));
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCategorySelect = (categoryValue) => {
        setActiveCategory(categoryValue);
        setFormData(prev => ({ ...prev, category: categoryValue }));
    };

    const handleFacilityToggle = (facilityId) => {
        setFormData(prev => ({
            ...prev,
            facilities: prev.facilities.includes(facilityId)
                ? prev.facilities.filter(f => f !== facilityId)
                : [...prev.facilities, facilityId]
        }));
    };

    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files);

        if (selectedImages.length + files.length > 5) {
            showNotification("Maksimal 5 gambar", "error");
            return;
        }

        setSelectedImages([...selectedImages, ...files]);
        const previews = files.map(file => URL.createObjectURL(file));
        setImagePreviews([...imagePreviews, ...previews]);
    };

    const removeImage = (index) => {
        setSelectedImages(selectedImages.filter((_, i) => i !== index));
        URL.revokeObjectURL(imagePreviews[index]);
        setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.title) {
            showNotification("Judul properti harus diisi", "error");
            return;
        }
        if (!formData.description) {
            showNotification("Deskripsi harus diisi", "error");
            return;
        }
        if (!formData.price) {
            showNotification("Harga harus diisi", "error");
            return;
        }
        if (!formData.address) {
            showNotification("Alamat harus diisi", "error");
            return;
        }
        if (!formData.city) {
            showNotification("Kota harus diisi", "error");
            return;
        }
        if (!formData.whatsapp) {
            showNotification("Nomor WhatsApp harus diisi", "error");
            return;
        }
        if (!formData.genderType) {
            showNotification("Tipe hunian harus dipilih", "error");
            return;
        }
        if (selectedImages.length === 0) {
            showNotification("Minimal upload 1 gambar properti", "error");
            return;
        }

        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            const formDataToSend = new FormData();
            formDataToSend.append('title', formData.title);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('category', formData.category);
            formDataToSend.append('price', formData.price);
            formDataToSend.append('address', formData.address);
            formDataToSend.append('city', formData.city);
            formDataToSend.append('whatsapp', formData.whatsapp);
            if (formData.instagram) formDataToSend.append('instagram', formData.instagram);
            formDataToSend.append('genderType', formData.genderType);
            formDataToSend.append('stock', formData.stock);

            if (formData.facilities.length > 0) {
                formDataToSend.append('facilities', JSON.stringify(formData.facilities));
            }

            selectedImages.forEach(image => {
                formDataToSend.append('images', image);
            });

            const response = await fetch('/api/residences', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            const data = await response.json();

            if (response.ok) {
                showNotification("Properti berhasil ditambahkan! 🎉", "success");
                setTimeout(() => {
                    navigate('/my-properties');
                }, 1500);
            } else {
                showNotification(data.message || "Gagal menambahkan properti", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error. Silakan coba lagi.", "error");
        } finally {
            setIsLoading(false);
        }
    };

    const getFacilityIcon = (facilityName) => {
        const name = facilityName.toLowerCase();
        if (name.includes('wifi')) return <FaWifi />;
        if (name.includes('ac')) return <FaSnowflake />;
        if (name.includes('parkir')) {
            if (name.includes('mobil')) return <FaCar />;
            if (name.includes('motor')) return <FaMotorcycle />;
            return <FaParking />;
        }
        if (name.includes('kamar mandi') || name.includes('bath')) return <FaBath />;
        if (name.includes('kasur') || name.includes('bed')) return <FaBed />;
        if (name.includes('dapur')) return <FaUtensils />;
        if (name.includes('cctv') || name.includes('keamanan')) return <FaShieldAlt />;
        return <FaHome />;
    };

    if (isLoadingUser) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-indigo-600 text-5xl mx-auto mb-4" />
                    <p className="text-gray-600">Memuat data profil...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors mb-4 group"
                    >
                        <FaArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                        <span>Kembali ke Dashboard</span>
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Tambah Properti Baru</h1>
                    <p className="text-gray-600 mt-1">Isi informasi properti Anda untuk mulai disewakan</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Pilih Jenis Properti</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {categoryOptions.map((category) => (
                                <button
                                    key={category.value}
                                    type="button"
                                    onClick={() => handleCategorySelect(category.value)}
                                    className={`relative group transition-all duration-300 transform hover:scale-102 ${activeCategory === category.value
                                        ? "shadow-xl scale-102"
                                        : "hover:shadow-lg"
                                        }`}
                                >
                                    <div className={`rounded-xl overflow-hidden bg-gradient-to-br ${category.bgGradient} p-6 text-white`}>
                                        <div className="flex items-center gap-4">
                                            <div className="text-4xl">{category.icon}</div>
                                            <div className="text-left flex-1">
                                                <h3 className="font-bold text-xl">{category.label}</h3>
                                                <p className="text-sm opacity-90 mt-1">{category.description}</p>
                                            </div>
                                            {activeCategory === category.value && (
                                                <FaCheckCircle className="text-white drop-shadow-lg" size={24} />
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Informasi Dasar</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Judul Properti 
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    placeholder="Contoh: Kost Eksklusif Dekat Kampus"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Deskripsi
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    rows="4"
                                    placeholder="Jelaskan detail properti Anda..."
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Harga per Bulan (Rp) 
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">Rp</span>
                                        <input
                                            type="text"
                                            value={priceDisplay}
                                            onChange={handlePriceChange}
                                            placeholder="1.500.000"
                                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Jumlah Kamar Tersedia
                                    </label>
                                    <input
                                        type="number"
                                        name="stock"
                                        value={formData.stock}
                                        onChange={handleChange}
                                        min="1"
                                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Tipe Hunian <span className="text-red-500">*</span>
                                </label>
                                <div className="flex gap-3">
                                    {genderTypes.map(gender => (
                                        <button
                                            key={gender.value}
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, genderType: gender.value }))}
                                            className={`flex-1 py-3 rounded-xl font-medium transition-all ${formData.genderType === gender.value
                                                ? "bg-indigo-600 text-white shadow-md"
                                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                                }`}
                                        >
                                            <span className="mr-2">{gender.icon}</span>
                                            {gender.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Lokasi */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Lokasi</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Alamat Lengkap 
                                </label>
                                <input
                                    type="text"
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Jalan, Gang, No. Rumah"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Kota 
                                </label>
                                <input
                                    type="text"
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Contoh: Jakarta, Surabaya, Bandung"
                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {/* Kontak - WhatsApp otomatis dari user dan DISABLED */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Kontak</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Nomor WhatsApp <span className="text-red-500">*</span>
                                   
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-green-500">
                                        <FaPhoneAlt size={14} />
                                    </span>
                                    <input
                                        type="tel"
                                        name="whatsapp"
                                        value={formData.whatsapp}
                                        onChange={handleChange}
                                        placeholder="Nomor WhatsApp akan otomatis terisi"
                                        disabled={true}
                                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 text-gray-500 cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Instagram (Opsional)
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">@</span>
                                    <input
                                        type="text"
                                        name="instagram"
                                        value={formData.instagram}
                                        onChange={handleChange}
                                        placeholder="username"
                                        className="w-full pl-8 pr-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Fasilitas */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Fasilitas</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {facilities.map(facility => (
                                <button
                                    key={facility.id}
                                    type="button"
                                    onClick={() => handleFacilityToggle(facility.id)}
                                    className={`flex items-center justify-center gap-2 p-3 rounded-xl border-2 transition-all ${formData.facilities.includes(facility.id)
                                        ? "border-indigo-500 bg-indigo-50 text-indigo-600"
                                        : "border-gray-200 bg-white text-gray-600 hover:border-indigo-300 hover:bg-indigo-50"
                                        }`}
                                >
                                    {getFacilityIcon(facility.name)}
                                    <span className="text-sm font-medium">{facility.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Foto Properti */}
                    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Foto Properti</h2>
                        <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-indigo-400 transition-colors">
                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleImageSelect}
                                className="hidden"
                                id="imageUpload"
                            />
                            <label htmlFor="imageUpload" className="cursor-pointer flex flex-col items-center gap-3">
                                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center">
                                    <FaImage className="text-indigo-600 text-2xl" />
                                </div>
                                <span className="text-gray-600 font-medium">Klik untuk upload gambar</span>
                                <span className="text-xs text-gray-400">PNG, JPG maksimal 5MB (Maksimal 5 gambar)</span>
                            </label>
                        </div>

                        {imagePreviews.length > 0 && (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mt-4">
                                {imagePreviews.map((preview, index) => (
                                    <div key={index} className="relative group">
                                        <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-32 object-cover rounded-xl shadow-md" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 w-7 h-7 flex items-center justify-center hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                                        >
                                            <FaTrash size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="flex gap-4 pt-4">
                        <button
                            type="button"
                            onClick={() => navigate('/my-properties')}
                            className="flex-1 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-all"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <FaSpinner className="animate-spin" size={18} />
                                    Menyimpan...
                                </span>
                            ) : (
                                <span className="flex items-center justify-center gap-2">
                                    <FaPlus size={16} />
                                    Tambah Properti
                                </span>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}