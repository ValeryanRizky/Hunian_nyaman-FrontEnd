import React, { useState, useEffect } from "react";
import { Star, MessageSquare, ThumbsUp, Flag, Loader2 } from "lucide-react";
import { useNotification } from "../Notification/NotificationContext";

export default function ReviewSection({ residenceId }) {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showReviewForm, setShowReviewForm] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { showNotification } = useNotification();

    const [formData, setFormData] = useState({
        rating: 0,
        comment: "",
        kebersihan: 0,
        keamanan: 0,
        lingkungan: 0,
        harga: 0,
        kepuasan: 0
    });

    useEffect(() => {
        fetchReviews();
    }, [residenceId]);

    const fetchReviews = async () => {
        setIsLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/reviews/residence/${residenceId}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                const data = await response.json();
                setReviews(data.data || []);
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Fungsi untuk masking nama seperti di Tokopedia
    const maskName = (name) => {
        if (!name) return "Pengguna";

        // Jika nama hanya 1 karakter
        if (name.length === 1) return name + "***";

        // Jika nama 2 karakter
        if (name.length === 2) return name[0] + "*";

        // Jika nama 3 karakter
        if (name.length === 3) return name[0] + "**";

        // Untuk nama panjang: huruf pertama + *** + huruf terakhir
        const firstChar = name.charAt(0);
        const lastChar = name.charAt(name.length - 1);
        return `${firstChar}***${lastChar}`;
    };

    const handleAspectRating = (aspect, value) => {
        const newAspect = { ...formData, [aspect]: value };
        const avg = (newAspect.kebersihan + newAspect.keamanan + newAspect.lingkungan + newAspect.harga + newAspect.kepuasan) / 5;
        setFormData(prev => ({ ...prev, [aspect]: value, rating: Math.round(avg) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.comment.trim()) {
            showNotification("Silakan isi komentar Anda", "error");
            return;
        }

        if (formData.kebersihan === 0 || formData.keamanan === 0 ||
            formData.lingkungan === 0 || formData.harga === 0 || formData.kepuasan === 0) {
            showNotification("Silakan beri rating untuk semua aspek", "error");
            return;
        }

        setIsSubmitting(true);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/reviews', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    residenceId: residenceId,
                    rating: formData.rating,
                    comment: formData.comment
                })
            });

            const data = await response.json();

            if (response.ok) {
                showNotification("Review berhasil ditambahkan! Terima kasih atas feedback Anda.", "success");
                setShowReviewForm(false);
                setFormData({
                    rating: 0,
                    comment: "",
                    kebersihan: 0,
                    keamanan: 0,
                    lingkungan: 0,
                    harga: 0,
                    kepuasan: 0
                });
                fetchReviews();
            } else {
                showNotification(data.message || "Gagal menambahkan review", "error");
            }
        } catch (error) {
            console.error("Error:", error);
            showNotification("Network error", "error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const getAverageRating = () => {
        if (reviews.length === 0) return 0;
        const sum = reviews.reduce((acc, rev) => acc + rev.rating, 0);
        return (sum / reviews.length).toFixed(1);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const ratingDistribution = [5, 4, 3, 2, 1].map(star => {
        const count = reviews.filter(r => Math.floor(r.rating) === star).length;
        const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
        return { star, count, percentage };
    });

    if (isLoading) {
        return (
            <div className="flex justify-center py-8">
                <Loader2 className="animate-spin text-blue-600 text-4xl" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Ulasan & Rating</h2>
                    <p className="text-sm text-slate-500 mt-1">{reviews.length} ulasan</p>
                </div>
                <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all text-sm font-semibold flex items-center gap-2"
                >
                    <MessageSquare size={16} />
                    {showReviewForm ? "Tutup Form" : "Tulis Ulasan"}
                </button>
            </div>

            {reviews.length > 0 && (
                <div className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-6 border border-amber-100">
                    <div className="flex flex-col md:flex-row gap-8">
                        <div className="text-center md:text-left">
                            <div className="text-5xl font-black text-slate-800">{getAverageRating()}</div>
                            <div className="flex items-center gap-1 mt-2 justify-center md:justify-start">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} size={18} className={star <= Math.floor(getAverageRating()) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                                ))}
                            </div>
                            <p className="text-sm text-slate-500 mt-2">dari {reviews.length} ulasan</p>
                        </div>
                        <div className="flex-1 space-y-2">
                            {ratingDistribution.map((item) => (
                                <div key={item.star} className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 w-12">
                                        <span className="text-sm font-medium">{item.star}</span>
                                        <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                    </div>
                                    <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${item.percentage}%` }} />
                                    </div>
                                    <div className="w-12 text-xs text-slate-500">{item.count}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {showReviewForm && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <h3 className="text-lg font-bold text-slate-800 mb-4">Tulis Ulasan Anda</h3>
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Kebersihan</label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" onClick={() => handleAspectRating('kebersihan', star)} className="focus:outline-none">
                                            <Star size={22} className={`transition-all ${star <= formData.kebersihan ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Keamanan</label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" onClick={() => handleAspectRating('keamanan', star)} className="focus:outline-none">
                                            <Star size={22} className={`transition-all ${star <= formData.keamanan ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Lingkungan</label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" onClick={() => handleAspectRating('lingkungan', star)} className="focus:outline-none">
                                            <Star size={22} className={`transition-all ${star <= formData.lingkungan ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Harga</label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" onClick={() => handleAspectRating('harga', star)} className="focus:outline-none">
                                            <Star size={22} className={`transition-all ${star <= formData.harga ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-700">Kepuasan</label>
                                <div className="flex gap-1">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button key={star} type="button" onClick={() => handleAspectRating('kepuasan', star)} className="focus:outline-none">
                                            <Star size={22} className={`transition-all ${star <= formData.kepuasan ? "text-yellow-400 fill-yellow-400" : "text-gray-300 hover:text-yellow-300"}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 pt-4">
                            <div className="flex items-center justify-between">
                                <label className="text-sm font-semibold text-slate-700">Rating Keseluruhan</label>
                                <div className="flex items-center gap-1">
                                    <span className="text-lg font-bold text-blue-600">{formData.rating}</span>
                                    <span className="text-sm text-slate-400">/5</span>
                                </div>
                            </div>
                            <div className="flex gap-1 mt-2">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star key={star} size={24} className={star <= formData.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"} />
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-2">Komentar Anda</label>
                            <textarea value={formData.comment} onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))} rows="4" placeholder="Bagikan pengalaman Anda menginap di properti ini..." className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" />
                        </div>

                        <div className="flex gap-3">
                            <button type="button" onClick={() => setShowReviewForm(false)} className="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors">Batal</button>
                            <button type="submit" disabled={isSubmitting} className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
                                {isSubmitting ? <span className="flex items-center gap-2"><Loader2 className="animate-spin" size={16} /> Mengirim...</span> : 'Kirim Ulasan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {reviews.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-100">
                    <MessageSquare size={48} className="text-gray-300 mx-auto mb-3" />
                    <p className="text-slate-500">Belum ada ulasan untuk properti ini</p>
                    <p className="text-sm text-slate-400 mt-1">Jadilah orang pertama yang memberikan ulasan!</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {reviews.map((review) => (
                        <div key={review.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start gap-4">
                                {/* Avatar dengan inisial yang dimasking juga */}
                                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                    {maskName(review.user?.name || 'U').charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <div className="flex flex-wrap justify-between items-start gap-2 mb-2">
                                        <div>
                                            {/* Nama yang sudah dimasking seperti di Tokopedia */}
                                            <h4 className="font-bold text-slate-800">{maskName(review.user?.name || 'Pengguna')}</h4>
                                            <p className="text-[10px] text-slate-400">{formatDate(review.createdAt)}</p>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Star size={14} className="text-yellow-400 fill-yellow-400" />
                                            <span className="font-bold text-slate-700">{review.rating}</span>
                                        </div>
                                    </div>
                                    <p className="text-slate-600 text-sm leading-relaxed mt-2">"{review.comment}"</p>
                                    <div className="flex gap-4 mt-3">
                                        <button className="flex items-center gap-1 text-xs text-slate-400 hover:text-blue-600 transition-colors">
                                            <ThumbsUp size={12} /> <span>Membantu</span>
                                        </button>
                                        <button className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-600 transition-colors">
                                            <Flag size={12} /> <span>Laporkan</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}