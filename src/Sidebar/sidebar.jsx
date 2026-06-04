import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    FaHotel,
    FaCity,
    FaCalendarCheck,
    FaUserCog,
    FaChevronLeft,
    FaSignOutAlt,
    FaPlusCircle,
    FaChartLine,
    FaListAlt  // ← Tambahkan ini untuk icon My Properties
} from "react-icons/fa";
import { LayoutDashboard } from "lucide-react";

export default function Sidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [userData, setUserData] = useState(null);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const user = localStorage.getItem('user');
        if (user) {
            setUserData(JSON.parse(user));
        }
    }, []);

    // Menu untuk SEEKER
    const seekerMenuItems = [
        { id: "dash", name: "Dashboard", icon: <LayoutDashboard />, path: "/dashboard" },
        { id: "kos", name: "Kos-Kosan", icon: <FaHotel />, path: "/kost" },
        { id: "apt", name: "Apartments", icon: <FaCity />, path: "/Apartement" },
        { id: "book", name: "My Bookings", icon: <FaCalendarCheck />, path: "/my-bookings" },
    ];

    // Menu untuk OWNER
    const ownerMenuItems = [
        { id: "dash", name: "Dashboard", icon: <LayoutDashboard />, path: "/dashboard" },
        { id: "my-properties", name: "My Properties", icon: <FaListAlt />, path: "/my-properties" },
        { id: "add-property", name: "Add Property", icon: <FaPlusCircle />, path: "/AddResidence" },
        { id: "owner-bookings", name: "Bookings", icon: <FaCalendarCheck />, path: "/owner-bookings" },
        { id: "ratings", name: "Ratings", icon: <FaChartLine />, path: "/Ratings" },
        { id: "book", name: "My Bookings", icon: <FaCalendarCheck />, path: "/my-bookings" },
    ];

    // Pilih menu berdasarkan role
    const menuItems = userData?.role === 'OWNER' ? ownerMenuItems : seekerMenuItems;

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/');
    };

    const getRoleLabel = (role) => {
        return role || 'User';
    };

    const getAvatarUrl = (name) => {
        return `https://ui-avatars.com/api/?name=${encodeURIComponent(name || 'User')}&background=6366f1&color=fff`;
    };

    return (
        <div
            className={`relative flex flex-col h-screen transition-all duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] bg-white border-r border-slate-200/60 ${isCollapsed ? "w-20" : "w-72"
                }`}
        >
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-12 z-50 flex h-6 w-6 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-400 shadow-sm transition-all hover:text-indigo-600 hover:border-indigo-200"
            >
                <FaChevronLeft className={`transition-transform duration-500 ${isCollapsed ? "rotate-180" : ""}`} size={10} />
            </button>

            <div className="flex h-24 items-center px-6">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-200 text-white">
                    <FaCity size={22} />
                </div>
                {!isCollapsed && (
                    <div className="ml-4 overflow-hidden">
                        <h1 className="text-lg font-bold tracking-tight text-slate-800 whitespace-nowrap leading-tight">
                            Hunian<span className="text-indigo-600">Nyaman</span>
                        </h1>
                        <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Property Management</p>
                    </div>
                )}
            </div>

            <div className="flex-1 px-4 mt-4 space-y-1">
                {menuItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.id}
                            onClick={() => navigate(item.path)}
                            className={`group relative flex w-full items-center rounded-xl py-3 px-3 transition-all duration-200 ${isActive
                                ? "bg-indigo-50 text-indigo-600 font-semibold"
                                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                                } ${isCollapsed ? "justify-center" : ""}`}
                        >
                            <span className={`text-xl transition-colors ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"}`}>
                                {item.icon}
                            </span>

                            {!isCollapsed && (
                                <span className="ml-4 text-[14px] tracking-wide whitespace-nowrap">{item.name}</span>
                            )}

                            {isActive && (
                                <div className="absolute right-0 h-5 w-1 rounded-l-full bg-indigo-600" />
                            )}

                            {isCollapsed && (
                                <div className="absolute left-14 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all bg-slate-800 text-white text-[11px] px-3 py-1.5 rounded-md whitespace-nowrap z-[100]">
                                    {item.name}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div className="p-4 border-t border-slate-100">
                <button
                    onClick={() => navigate("/settings")}
                    className={`flex w-full items-center rounded-xl py-3 px-3 mb-2 text-slate-500 hover:bg-slate-50 transition-all ${isCollapsed ? "justify-center" : ""}`}
                >
                    <FaUserCog size={20} className="shrink-0" />
                    {!isCollapsed && <span className="ml-4 text-sm font-medium">Settings</span>}
                </button>

                <div className={`flex items-center gap-3 p-2 rounded-2xl bg-slate-50/80 ${isCollapsed ? "justify-center" : ""}`}>
                    <img
                        src={getAvatarUrl(userData?.name || 'User')}
                        className="h-9 w-9 rounded-lg object-cover"
                        alt="Avatar"
                    />
                    {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-[13px] font-bold text-slate-800 truncate">
                                {userData?.name || 'Guest User'}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">
                                {getRoleLabel(userData?.role)}
                            </p>
                        </div>
                    )}
                    {!isCollapsed && (
                        <button
                            onClick={handleLogout}
                            className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                        >
                            <FaSignOutAlt size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}   