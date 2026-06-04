import React from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentErrorPage = () => {
    const navigate = useNavigate();

    return (
        <div className='min-h-screen bg-gray-100'>
            <div className='container mx-auto py-8 px-4'>
                <div className='max-w-2xl mx-auto bg-white rounded-lg shadow-md p-8 text-center'>
                    <div className='w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6'>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </div>
                    <h1 className='text-3xl font-bold text-gray-800 mb-4'>Thanh toán thất bại!</h1>
                    <p className='text-gray-600 mb-8'>
                        Có lỗi xảy ra trong quá trình thanh toán. Vui lòng thử lại hoặc liên hệ với bộ phận hỗ trợ.
                    </p>
                    <div className='flex justify-center gap-4'>
                        <button 
                            onClick={() => navigate('/checkout')}
                            className='px-6 py-2 bg-[#002864] text-white rounded hover:bg-[#001a4d] transition-colors'
                        >
                            Thử lại
                        </button>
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

export default PaymentErrorPage;
