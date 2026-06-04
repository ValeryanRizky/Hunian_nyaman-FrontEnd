import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook, FaApple, FaEye, FaEyeSlash } from "react-icons/fa6";

const Register = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""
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

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address");
      return;
    }

    if (formData.name.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }

    setIsLoading(true);
    setError("");

    const payload = {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password
    };

    try {
      const response = await fetch('/api/auth/sign-up', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (response.ok) {
        if (data.token) {
          localStorage.setItem('token', data.token);
        }

        if (data.user || data.data) {
          localStorage.setItem('user', JSON.stringify(data.user || data.data));
        }

        alert('Registration successful! Please sign in.');
        navigate('/');
      } else {
        setError(data.message || data.error || "Registration failed. Please try again.");
      }
    } catch (error) {
      setError("Network error. Please make sure the backend server is running at http://localhost:5001");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-white font-sans selection:bg-[#3F72AF] selection:text-white">
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden group">
        <img
          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?q=80&w=1000&auto=format&fit=crop"
          alt="Building"
          className="absolute inset-0 w-full h-full object-cover transform scale-105 group-hover:scale-110 transition-transform duration-[2000ms] ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#112D4E]/70 via-[#112D4E]/20 to-transparent"></div>
      </div>

      <div className="flex-1 h-full bg-[#3F72AF] lg:bg-white lg:rounded-tl-[80px] lg:-ml-20 z-10 flex flex-col justify-center px-8 sm:px-16 relative shadow-[-20px_0_40px_rgba(0,0,0,0.1)]">
        <div className="w-full max-w-md mx-auto py-4">
          <div className="text-center lg:text-left mb-6 animate-fadeInUp">
            <h1 className="text-3xl lg:text-4xl font-extrabold text-white lg:text-[#112D4E] tracking-tight leading-tight">
              Create Account
            </h1>
            <p className="text-blue-100 lg:text-slate-500 text-sm mt-1 font-medium opacity-90">
              Enter your details to build your professional profile.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/20 lg:bg-red-50 border border-red-500/50 lg:border-red-200 rounded-xl">
              <p className="text-red-600 text-xs text-center font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <InputField
              label="Full Name"
              placeholder="John Doe"
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <InputField
              label="Email Address"
              placeholder="name@example.com"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <InputField
              label="Phone Number"
              placeholder="08123456789"
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              isPhone
              required
            />

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-blue-50 lg:text-[#112D4E]/70 ml-1 uppercase tracking-[0.1em]">
                Password
              </label>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-5 py-2.5 bg-white/10 lg:bg-slate-50 border-2 border-transparent rounded-xl text-white lg:text-gray-800 placeholder-blue-200/50 lg:placeholder-slate-400 focus:outline-none focus:border-[#3F72AF] focus:bg-white lg:focus:bg-white transition-all duration-300 shadow-sm focus:shadow-md text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-100 lg:text-slate-400 hover:text-[#3F72AF] transition-colors"
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-blue-50 lg:text-[#112D4E]/70 ml-1 uppercase tracking-[0.1em]">
                Confirm Password
              </label>
              <div className="relative group">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-5 py-2.5 bg-white/10 lg:bg-slate-50 border-2 border-transparent rounded-xl text-white lg:text-gray-800 placeholder-blue-200/50 lg:placeholder-slate-400 focus:outline-none focus:border-[#3F72AF] focus:bg-white lg:focus:bg-white transition-all duration-300 shadow-sm focus:shadow-md text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-100 lg:text-slate-400 hover:text-[#3F72AF] transition-colors"
                >
                  {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>
            </div>

            <div className="pt-3">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 bg-[#112D4E] lg:bg-[#3F72AF] text-white font-bold rounded-xl shadow-[0_10px_20px_rgba(63,114,175,0.3)] hover:shadow-[0_15px_25px_rgba(63,114,175,0.4)] hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-300 text-sm tracking-wide disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Creating Account...
                  </div>
                ) : (
                  "Get Started"
                )}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <p className="mt-8 text-center text-blue-100 lg:text-slate-500 text-[13px] font-medium">
              Already a member?{" "}
              <span
                onClick={() => navigate("/")}
                className="text-white lg:text-[#3F72AF] font-bold cursor-pointer hover:underline underline-offset-4 decoration-2 transition-all"
              >
                Sign In
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const InputField = ({ label, placeholder, type, name, value, onChange, isPhone, required }) => (
  <div className="space-y-1 group">
    <label className="block text-[11px] font-bold text-blue-50 lg:text-[#112D4E]/70 ml-1 uppercase tracking-[0.1em] group-focus-within:text-[#3F72AF] transition-colors duration-300">
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      inputMode={isPhone ? "numeric" : "text"}
      placeholder={placeholder}
      required={required}
      onInput={isPhone ? (e) => { e.target.value = e.target.value.replace(/[^0-9]/g, ''); } : undefined}
      className="w-full px-5 py-2.5 bg-white/10 lg:bg-slate-50 border-2 border-transparent rounded-xl text-white lg:text-gray-800 placeholder-blue-200/50 lg:placeholder-slate-400 focus:outline-none focus:border-[#3F72AF] focus:bg-white lg:focus:bg-white transition-all duration-300 shadow-sm focus:shadow-md text-sm"
    />
  </div>
);

const SocialBtn = ({ icon }) => (
  <button className="flex-1 flex justify-center p-2.5 border-2 border-white/10 lg:border-slate-100 rounded-xl bg-white/5 lg:bg-white hover:bg-slate-50 lg:hover:border-[#3F72AF]/20 shadow-sm hover:shadow-md transition-all duration-300 group active:scale-90">
    <div className="group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
  </button>
);

export default Register;