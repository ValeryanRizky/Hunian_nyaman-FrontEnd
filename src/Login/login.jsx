import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaApple, FaEye, FaEyeSlash } from "react-icons/fa6";
import { useNotification } from "../Notification/NotificationContext";

export default function Login() {
    const navigate = useNavigate();
    const { showNotification } = useNotification();
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (error) setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError("Please enter a valid email address");
            showNotification("Please enter a valid email address", "error");
            return;
        }

        if (!formData.password) {
            setError("Please enter your password");
            showNotification("Please enter your password", "error");
            return;
        }

        setIsLoading(true);
        setError("");

        const payload = {
            email: formData.email,
            password: formData.password
        };

        try {
            const response = await fetch('/api/auth/sign-in', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.ok) {
                const token = data.token;
                if (token) {
                    localStorage.setItem('token', token);
                }

                let user = null;

                try {
                    const userResponse = await fetch('/api/users/me', {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        }
                    });

                    if (userResponse.ok) {
                        const userData = await userResponse.json();
                        user = userData.user || userData.data || userData;
                        localStorage.setItem('user', JSON.stringify(user));
                    } else {
                        if (data.user || data.data) {
                            user = data.user || data.data;
                            localStorage.setItem('user', JSON.stringify(user));
                        }
                    }
                } catch (err) {
                    console.error("Error fetching user data:", err);
                    if (data.user || data.data) {
                        user = data.user || data.data;
                        localStorage.setItem('user', JSON.stringify(user));
                    }
                }

                const userName = user?.name || formData.email.split('@')[0];
                showNotification(`Welcome back, ${userName}! 🎉`, "success");

                setTimeout(() => {
                    navigate('/dashboard');
                }, 1500);
            } else {
                const errorMsg = data.message || data.error || "Invalid email or password. Please try again.";
                setError(errorMsg);
                showNotification(errorMsg, "error");
            }
        } catch (error) {
            const errorMsg = "Network error. Please make sure the backend server is running at http://localhost:5001";
            setError(errorMsg);
            showNotification(errorMsg, "error");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full overflow-hidden font-sans bg-slate-50">
            <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
                <img
                    src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1000&auto=format&fit=crop"
                    alt="Building"
                    className="absolute inset-0 w-full h-full object-cover transform scale-105 hover:scale-100 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-tr from-[#112D4E]/60 to-transparent"></div>
            </div>

            <div className="w-full lg:w-1/2 flex items-center bg-[#3F72AF] lg:bg-white relative">
                <div className="hidden lg:block absolute inset-y-0 -left-16 w-32 bg-white rounded-l-[80px] shadow-[-20px_0_30px_rgba(0,0,0,0.05)]"></div>

                <div className="z-10 w-full max-w-xl mx-auto px-8 sm:px-16 py-10">
                    <div className="mb-10">
                        <h1 className="text-4xl lg:text-5xl font-extrabold text-white lg:text-[#112D4E] tracking-tight mb-3">
                            Welcome Back
                        </h1>
                        <p className="text-blue-100 lg:text-slate-500 text-lg font-medium">
                            Please sign in to access your account.
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/20 lg:bg-red-50 border border-red-500/50 lg:border-red-200 rounded-2xl">
                            <p className="text-red-600 text-sm text-center font-medium">{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-5">
                            <div>
                                <label className="block text-sm font-bold text-blue-50 lg:text-[#112D4E] mb-2 ml-1 uppercase tracking-wider">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="name@example.com"
                                    className="w-full h-14 px-6 bg-white/10 lg:bg-slate-100 border-2 border-transparent rounded-2xl text-white lg:text-gray-800 placeholder-blue-200 lg:placeholder-slate-400 focus:outline-none focus:border-[#3F72AF] focus:bg-white lg:focus:bg-white transition-all duration-300 shadow-inner"
                                    required
                                />
                            </div>

                            <div className="relative">
                                <label className="block text-sm font-bold text-blue-50 lg:text-[#112D4E] mb-2 ml-1 uppercase tracking-wider">
                                    Password
                                </label>
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        className="w-full h-14 px-6 bg-white/10 lg:bg-slate-100 border-2 border-transparent rounded-2xl text-white lg:text-gray-800 placeholder-blue-200 lg:placeholder-slate-400 focus:outline-none focus:border-[#3F72AF] focus:bg-white lg:focus:bg-white transition-all duration-300 shadow-inner"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-5 top-1/2 -translate-y-1/2 text-blue-100 lg:text-slate-400 hover:text-[#3F72AF]"
                                    >
                                        {showPassword ? <FaEyeSlash size={20} /> : <FaEye size={20} />}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-between text-sm pt-2">
                            <label className="flex items-center space-x-2 text-blue-50 lg:text-slate-600 cursor-pointer group">
                                <input type="checkbox" className="w-5 h-5 rounded-lg border-none bg-white/20 lg:bg-slate-200 text-[#3F72AF] focus:ring-[#3F72AF] transition-all" />
                                <span className="group-hover:text-white lg:group-hover:text-[#3F72AF] transition-colors">Remember me</span>
                            </label>
                            <a href="#" className="text-white lg:text-[#3F72AF] font-bold hover:underline underline-offset-4 transition-all">
                                Forgot Password?
                            </a>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-4 bg-[#112D4E] lg:bg-[#3F72AF] text-white font-bold rounded-2xl shadow-xl hover:shadow-[#3F72AF]/30 hover:-translate-y-1 active:scale-[0.98] transition-all duration-300 text-lg disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="flex items-center justify-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Signing In...
                                </div>
                            ) : (
                                "Sign In"
                            )}
                        </button>
                    </form>

                    <p className="mt-12 text-center text-blue-100 lg:text-slate-500 font-medium">
                        Don't have an account?{" "}
                        <span
                            onClick={() => navigate("/register")}
                            className="text-white lg:text-[#3F72AF] font-extrabold cursor-pointer hover:underline underline-offset-4 transition-all"
                        >
                            Sign Up
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}

const SocialIcon = ({ img }) => (
    <button className="flex-1 lg:flex-none flex justify-center items-center p-4 border-2 border-white/20 lg:border-slate-100 rounded-2xl bg-white/5 lg:bg-white hover:bg-slate-50 lg:hover:border-[#3F72AF]/30 transition-all group">
        <img src={img} className="w-7 h-7 group-hover:scale-110 transition-transform" alt="social" />
    </button>
);