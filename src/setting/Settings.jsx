import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaShieldAlt,
    FaArrowLeft,
    FaCheckCircle,
    FaSpinner,
    FaExclamationTriangle,
    FaBuilding,
    FaHome
} from "react-icons/fa";
import { useNotification } from "../Notification/NotificationContext";


export default function Settings() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [userData, setUserData] = useState(null);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            setUserData(JSON.parse(user));
        }
    }, []);

    const handleUpgradeToOwner = async () => {
        if (!userData) return;

        setIsUpgrading(true);

        try {
            const token = localStorage.getItem('token');

            const response = await fetch(`/api/users/update-role/${userData.id}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    role: 'OWNER'
                })
            });

            const data = await response.json();

            if (response.ok) {
                const updatedUser = { ...userData, role: 'OWNER' };
                localStorage.setItem('user', JSON.stringify(updatedUser));
                setUserData(updatedUser);

                showNotification('Congratulations! You are now a Property Owner! 🎉', 'success');
                setShowConfirmModal(false);

                try {
                    const userResponse = await fetch('/api/users/me', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    if (userResponse.ok) {
                        const freshUserData = await userResponse.json();
                        const freshUser = freshUserData.user || freshUserData.data || freshUserData;
                        localStorage.setItem('user', JSON.stringify(freshUser));
                        setUserData(freshUser);
                    }
                } catch (err) {
                    console.error("Error refreshing user data:", err);
                }

                setTimeout(() => {
                    navigate('/dashboard');
                }, 1500);
            } else {
                showNotification(data.message || data.error || 'Failed to upgrade role', 'error');
            }
        } catch (error) {
            console.error('Error upgrading role:', error);
            showNotification('Network error. Please try again.', 'error');
        } finally {
            setIsUpgrading(false);
        }
    };

    const getRoleBadge = (role) => {
        switch (role) {
            case 'OWNER':
                return (
                    <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-semibold">
                        Property Owner
                    </span>
                );
            default:
                return (
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
                        Property Seeker
                    </span>
                );
        }
    };

    const getRoleIcon = (role) => {
        switch (role) {
            case 'OWNER':
                return <FaBuilding className="text-purple-600" size={24} />;
            case 'ADMIN':
                return <FaShieldAlt className="text-red-600" size={24} />;
            default:
                return <FaHome className="text-blue-600" size={24} />;
        }
    };

    if (!userData) {
        return (
            <div className="flex items-center justify-center h-screen bg-gray-50">
                <div className="text-center">
                    <FaSpinner className="animate-spin text-indigo-600 text-4xl mx-auto mb-4" />
                    <p className="text-gray-600">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors mb-4"
                    >
                        <FaArrowLeft size={16} />
                        <span>Back to Dashboard</span>
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                    <p className="text-gray-600 mt-1">Manage your account settings and preferences</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sticky top-8">
                            <div className="text-center mb-6">
                                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-3xl font-bold">
                                    {userData.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                                <h3 className="font-semibold text-gray-900">{userData.name}</h3>
                                <p className="text-sm text-gray-500 mt-1">{userData.email}</p>
                                <div className="mt-2">
                                    {getRoleBadge(userData.role)}
                                </div>
                            </div>

                            <nav className="space-y-2">
                                <button className="w-full text-left px-4 py-2 text-indigo-600 bg-indigo-50 rounded-lg font-medium">
                                    Profile Settings
                                </button>
                            </nav>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Profile Information */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Profile Information</h2>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                                    <FaUser className="text-gray-400 mt-1" size={20} />
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                        <p className="text-gray-900">{userData.name}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                                    <FaEnvelope className="text-gray-400 mt-1" size={20} />
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <p className="text-gray-900">{userData.email}</p>
                                    </div>
                                </div>

                                {/* Phone Number */}
                                <div className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                                    <FaPhone className="text-gray-400 mt-1" size={20} />
                                    <div className="flex-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                                        <p className="text-gray-900">
                                            {userData.phone && userData.phone !== 'null' && userData.phone !== ''
                                                ? userData.phone
                                                : 'Not provided'}
                                        </p>
                                    </div>
                                </div>

                                {/* User ID - Sudah Dihapus */}
                            </div>
                        </div>

                        {/* Role Information */}
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <FaShieldAlt className="text-indigo-600" size={24} />
                                    <h2 className="text-xl font-semibold text-gray-900">Account Type</h2>
                                </div>
                                {getRoleBadge(userData.role)}
                            </div>

                            <div className="flex items-start gap-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl mb-4">
                                {getRoleIcon(userData.role)}
                                <div>
                                    <p className="text-gray-800 font-medium">
                                        {userData.role === 'SEEKER' && 'You are currently a Property Seeker'}
                                        {userData.role === 'OWNER' && 'You are a verified Property Owner'}
                                        {userData.role === 'ADMIN' && 'You are an Administrator'}
                                    </p>
                                    <p className="text-gray-600 text-sm mt-1">
                                        {userData.role === 'SEEKER' && 'As a Seeker, you can browse and book properties.'}
                                        {userData.role === 'OWNER' && 'As an Owner, you can list and manage your properties.'}
                                        {userData.role === 'ADMIN' && 'As an Admin, you have full access to the platform.'}
                                    </p>
                                </div>
                            </div>

                            {/* Upgrade to Owner Section (only for SEEKER) */}
                            {userData.role === 'SEEKER' && (
                                <div className="mt-6 p-4 border-2 border-dashed border-indigo-200 rounded-xl bg-indigo-50/30">
                                    <div className="flex items-start justify-between flex-wrap gap-4">
                                        <div>
                                            <h3 className="font-semibold text-gray-900 mb-1">Become a Property Owner</h3>
                                            <p className="text-sm text-gray-600">
                                                List your properties, manage bookings, and earn revenue by becoming an owner.
                                            </p>
                                            <ul className="mt-3 space-y-1">
                                                <li className="flex items-center gap-2 text-sm text-gray-600">
                                                    <FaCheckCircle className="text-green-500" size={14} />
                                                    List unlimited properties
                                                </li>
                                                <li className="flex items-center gap-2 text-sm text-gray-600">
                                                    <FaCheckCircle className="text-green-500" size={14} />
                                                    Manage bookings and availability
                                                </li>
                                                <li className="flex items-center gap-2 text-sm text-gray-600">
                                                    <FaCheckCircle className="text-green-500" size={14} />
                                                    Access owner dashboard with analytics
                                                </li>
                                            </ul>
                                        </div>
                                        <button
                                            onClick={() => setShowConfirmModal(true)}
                                            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                                        >
                                            Upgrade to Owner
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Owner Benefits (for OWNER) */}
                            {userData.role === 'OWNER' && (
                                <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
                                    <div className="flex items-center gap-3 mb-2">
                                        <FaCheckCircle className="text-green-600" size={20} />
                                        <h3 className="font-semibold text-green-900">Owner Benefits Active</h3>
                                    </div>
                                    <p className="text-sm text-green-700">
                                        You have full access to owner features. Start listing your properties and manage bookings from your dashboard.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Danger Zone */}
                        <div className="bg-white rounded-2xl shadow-sm border border-red-200 p-6">
                            <h2 className="text-xl font-semibold text-red-600 mb-4">Danger Zone</h2>
                            <div className="space-y-3">
                                <button className="text-red-600 hover:text-red-700 text-sm font-medium">
                                    Delete Account
                                </button>
                                <p className="text-xs text-gray-500">
                                    Once you delete your account, there is no going back. Please be certain.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full p-6 animate-fadeInUp">
                        <div className="text-center mb-4">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-amber-100 flex items-center justify-center">
                                <FaExclamationTriangle className="text-amber-600" size={28} />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Upgrade to Owner</h3>
                            <p className="text-gray-600">
                                Are you sure you want to upgrade your account to Property Owner?
                                This action will give you access to owner features.
                            </p>
                        </div>

                        <div className="bg-gray-50 rounded-xl p-4 mb-6">
                            <p className="text-sm text-gray-700">
                                <span className="font-semibold">Note:</span> As an owner, you can list properties and manage bookings.
                                You will still be able to browse and book properties as a seeker.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpgradeToOwner}
                                disabled={isUpgrading}
                                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isUpgrading ? (
                                    <span className="flex items-center justify-center gap-2">
                                        <FaSpinner className="animate-spin" size={16} />
                                        Processing...
                                    </span>
                                ) : (
                                    'Yes, Upgrade Me'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}