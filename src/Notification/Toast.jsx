import React, { useEffect, useState } from 'react';
import { FaCheckCircle, FaTimesCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

const Toast = ({ message, type = 'success', duration = 3000, onClose }) => {
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(false);
            if (onClose) setTimeout(onClose, 300);
        }, duration);

        return () => clearTimeout(timer);
    }, [duration, onClose]);

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <FaCheckCircle className="text-green-500" size={20} />;
            case 'error':
                return <FaTimesCircle className="text-red-500" size={20} />;
            case 'info':
                return <FaInfoCircle className="text-blue-500" size={20} />;
            default:
                return <FaCheckCircle className="text-green-500" size={20} />;
        }
    };

    const getBgColor = () => {
        switch (type) {
            case 'success':
                return 'bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500';
            case 'error':
                return 'bg-gradient-to-r from-red-50 to-rose-50 border-l-4 border-red-500';
            case 'info':
                return 'bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500';
            default:
                return 'bg-gradient-to-r from-green-50 to-emerald-50 border-l-4 border-green-500';
        }
    };

    return (
        <div
            className={`fixed top-20 right-6 z-50 transform transition-all duration-300 ease-out ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
                }`}
        >
            <div className={`${getBgColor()} rounded-lg shadow-xl w-80 backdrop-blur-sm bg-opacity-90`}>
                <div className="p-4 flex items-start gap-3">
                    <div className="flex-shrink-0 pt-0.5">
                        {getIcon()}
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-gray-800">
                            {type === 'success' ? 'Success!' : type === 'error' ? 'Error!' : 'Info'}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5">{message}</p>
                    </div>
                    <button
                        onClick={() => {
                            setIsVisible(false);
                            if (onClose) setTimeout(onClose, 300);
                        }}
                        className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FaTimes size={14} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Toast;