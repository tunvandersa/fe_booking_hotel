import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import bookingService from '../services/bookingService';

const PaymentSuccessPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const bookingId = searchParams.get('bookingId');

    useEffect(() => {
        if (!bookingId) {
            navigate('/');
            return;
        }
        setLoading(false);
    }, [bookingId, navigate]);

    return (
        <div className='min-h-screen bg-gray-100'>
            <div className='container mx-auto py-8 px-4'>
                <div className='max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8 text-center'>
                    <div className='w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className='text-3xl font-bold text-gray-800 mb-4'>Thanh toán thành công!</h1>
                    <p className='text-gray-600 mb-8'>
                        Cảm ơn bạn đã thanh toán. Mã đặt phòng của bạn là <span className='font-bold text-gray-900'>#{bookingId}</span>.
                    </p>
                    <div className='flex justify-center gap-4'>
                        <button 
                            onClick={() => navigate('/')}
                            className='px-6 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors'
                        >
                            Về trang chủ
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccessPage;
