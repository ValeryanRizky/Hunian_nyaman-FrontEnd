import React from 'react';
import { Instagram, Facebook, MessageCircle, Music2, Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { FaCity } from 'react-icons/fa6';

export default function Footer  ()  {
    return (
        <footer className="relative bg-gradient-to-b from-[#467BB0] to-[#36628f] text-white pt-16 pb-8 px-8 md:px-16 overflow-hidden">
            {/* Dekorasi Aksen Lingkaran (Opsional untuk estetika) */}
            <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>

            <div className="max-w-7xl mx-auto relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">

                    {/* Section 1: Brand & Bio (Span 4) */}
                    <div className="lg:col-span-4 space-y-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-white p-2 rounded-xl shadow-lg shadow-blue-900/20">
                               <FaCity size={28} color='black'/>
                            </div>
                            <h2 className="text-2xl font-extrabold tracking-tight italic">Hunian<span className="text-blue-200">Nyaman</span></h2>
                        </div>
                        <p className="text-blue-100/80 leading-relaxed text-sm max-w-sm">
                            Solusi terbaik untuk mencari hunian impian. Kami menyediakan ribuan pilihan Apartemen dan Kost dengan kualitas terjamin di lokasi paling strategis.
                        </p>
                        <div className="flex gap-4 pt-2">
                            {[Instagram, Facebook, Music2, MessageCircle].map((Icon, idx) => (
                                <a key={idx} href="#" className="p-2.5 bg-white/10 hover:bg-white hover:text-[#467BB0] rounded-lg transition-all duration-300 border border-white/10">
                                    <Icon size={20} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Section 2: Links (Span 5) */}
                    <div className="lg:col-span-5 grid grid-cols-2 gap-8 md:border-l border-white/10 md:pl-12">
                        <div>
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                Quick Link <span className="w-8 h-[2px] bg-blue-300/50"></span>
                            </h3>
                            <ul className="space-y-4 text-sm text-blue-100/70">
                                {['Home Page', 'Cari Appartment', 'Cari Kost', 'About Us', 'FAQ'].map((link) => (
                                    <li key={link}>
                                        <a href="#" className="hover:text-white hover:translate-x-1 flex items-center gap-2 transition-all duration-200 group">
                                            <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" /> {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                                Properti <span className="w-8 h-[2px] bg-blue-300/50"></span>
                            </h3>
                            <ul className="space-y-4 text-sm text-blue-100/70">
                                {['Apartment Bulanan', 'Kost Putra', 'Kost Putri', 'Kost Campur'].map((link) => (
                                    <li key={link}>
                                        <a href="#" className="hover:text-white hover:translate-x-1 flex items-center gap-2 transition-all duration-200 group">
                                            <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" /> {link}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Section 3: Kontak (Span 3) */}
                    <div className="lg:col-span-3 space-y-6 md:border-l border-white/10 md:pl-12">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            Kontak Kami <span className="w-8 h-[2px] bg-blue-300/50"></span>
                        </h3>
                        <div className="space-y-4 text-sm text-blue-100/80">
                            <div className="flex items-start gap-3">
                                <MapPin size={18} className="text-blue-300 shrink-0" />
                                <span>Alam Sutra, Tangerang, Banten</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone size={18} className="text-blue-300 shrink-0" />
                                <span>+62 998 - 8790 - 1023</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail size={18} className="text-blue-300 shrink-0" />
                                <span>info@HunianNyaman.id</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar: Copyright & Policy */}
                <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-blue-200/50">
                        © 2026 HunianNyaman. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6 text-xs font-medium text-blue-100/60 uppercase tracking-widest">
                        <a href="#" className="hover:text-white transition-colors">Terms & Condition</a>
                        <span className="w-1 h-1 bg-white/20 rounded-full"></span>
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                    </div>
                </div>
            </div>
        </footer>
    );
};