import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import bookingService from '../services/bookingService'
import authService from '../services/authService'
import { toast } from 'react-toastify'

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [bookingSession, setBookingSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [bookingResult, setBookingResult] = useState(null);
  
  // Form state
  const [guestInfo, setGuestInfo] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialRequests: ''
  });
  
  // THAY ĐỔI 1: Mặc định là VnPay
  const [paymentMethod, setPaymentMethod] = useState('VnPay');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!authService.isLoggedIn()) {
        toast.info("Vui lòng đăng nhập để tiếp tục đặt phòng.");
        navigate('/login', { state: { from: '/checkout' } });
        return;
    }
    
    // Auto-fill user data
    const user = authService.getUser();
    if (user) {
         setGuestInfo(prev => ({
            ...prev,
            fullName: user.fullName || '',
            email: user.email || '',
            phone: user.phone || ''
         }));
    }

    fetchBookingSession();
  }, []);

  const fetchBookingSession = async () => {
    try {
      const response = await bookingService.getBookingSession();
      if (response.data && response.data.rooms?.length > 0) {
        setBookingSession(response.data);
      } else {
        navigate('/booking');
      }
    } catch (error) {
      console.error('Error fetching booking session:', error);
      navigate('/booking');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!guestInfo.fullName.trim()) {
      newErrors.fullName = 'Vui lòng nhập họ tên';
    }
    
    if (!guestInfo.email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestInfo.email)) {
      newErrors.email = 'Email không hợp lệ';
    }
    
    if (!guestInfo.phone.trim()) {
      newErrors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!/^[0-9]{10,11}$/.test(guestInfo.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Số điện thoại không hợp lệ';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setGuestInfo(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setSubmitting(true);
    try {
      const checkoutData = {
        guestInfo: guestInfo,
        paymentMethod: paymentMethod // Luôn là 'BankTransfer'
      };

      const response = await bookingService.checkout(checkoutData);
      
      if (response.data) {
        if (response.data.paymentUrl) {
           window.location.href = response.data.paymentUrl;
           return;
        }
        setBookingResult(response.data);
      }
    } catch (error) {
      console.error('Checkout error:', error);
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi đặt phòng';
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingResult) {
    return (
      <div className='min-h-screen bg-gray-100'>
        <div className='container mx-auto py-8 px-4'>
          <div className='max-w-3xl mx-auto'>
            <div className='bg-green-500 text-white rounded-t-sm p-6 text-center'>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h1 className='text-2xl font-bold'>Đặt phòng thành công!</h1>
              <p className='mt-2'>Mã đặt phòng: <span className='font-mono text-xl'>{bookingResult.bookingCode}</span></p>
            </div>

            <div className='bg-white rounded-b-sm shadow-lg p-6'>
              <div className='grid md:grid-cols-2 gap-6'>
                <div>
                  <h3 className='text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2'>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    Thông tin khách sạn
                  </h3>
                  <p className='font-medium text-gray-900'>{bookingResult.hotelName}</p>
                  <div className='mt-3 space-y-1 text-sm text-gray-600'>
                    <p>Nhận phòng: <span className='font-medium text-gray-800'>{formatDate(bookingResult.checkIn)}</span></p>
                    <p>Trả phòng: <span className='font-medium text-gray-800'>{formatDate(bookingResult.checkOut)}</span></p>
                    <p>Số đêm: <span className='font-medium text-gray-800'>{bookingResult.nights} đêm</span></p>
                  </div>
                </div>

                <div>
                  <h3 className='text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2'>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Thông tin khách hàng
                  </h3>
                  <div className='space-y-1 text-sm text-gray-600'>
                    <p>Họ tên: <span className='font-medium text-gray-800'>{bookingResult.guestInfo.fullName}</span></p>
                    <p>Email: <span className='font-medium text-gray-800'>{bookingResult.guestInfo.email}</span></p>
                    <p>Điện thoại: <span className='font-medium text-gray-800'>{bookingResult.guestInfo.phone}</span></p>
                  </div>
                </div>
              </div>

              <div className='mt-6 pt-6 border-t'>
                <h3 className='text-lg font-semibold text-gray-800 mb-3'>Phòng đã đặt</h3>
                <div className='space-y-2'>
                  {bookingResult.rooms.map((room, idx) => (
                    <div key={idx} className='flex justify-between items-center py-2 px-3 bg-gray-50 rounded-none border border-gray-100'>
                      <div>
                        <p className='font-medium text-gray-800'>{room.roomTypeName} - Phòng {room.roomNumber}</p>
                        <p className='text-sm text-gray-600'>
                          {room.adults} người lớn
                          {room.children > 0 && `, ${room.children} trẻ em`}
                          {room.infants > 0 && `, ${room.infants} em bé`}
                        </p>
                      </div>
                      <p className='font-medium text-[#F2A900]'>{formatCurrency(room.price)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className='mt-6 pt-6 border-t'>
                <div className='flex justify-between items-center'>
                  <span className='text-lg font-semibold text-gray-800'>Tổng tiền</span>
                  <span className='text-2xl font-bold text-[#F2A900]'>{formatCurrency(bookingResult.totalPrice)}</span>
                </div>
                <p className='text-sm text-gray-500 mt-1'>
                  Phương thức thanh toán: {bookingResult.paymentMethod === 'BankTransfer' ? 'Chuyển khoản ngân hàng' : bookingResult.paymentMethod}
                </p>
              </div>

              <div className='mt-8 flex gap-4'>
                <button
                  onClick={() => navigate('/')}
                  className='flex-1 py-3 bg-gray-200 text-gray-700 font-semibold rounded-sm hover:bg-gray-300 transition-colors'
                >
                  Về trang chủ
                </button>
                <button
                  onClick={() => window.print()}
                  className='flex-1 py-3 bg-[#F2A900] text-white font-semibold rounded-sm hover:bg-[#e09800] transition-colors flex items-center justify-center gap-2'
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  In xác nhận
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className='min-h-screen bg-gray-100 flex items-center justify-center'>
        <div className='text-center'>
          <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-[#F2A900] mx-auto'></div>
          <p className='mt-4 text-gray-600'>Đang tải...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-100'>
      <div className='container mx-auto py-8 px-4'>
        <div className='max-w-6xl mx-auto'>
          <h1 className='text-2xl font-bold text-gray-800 mb-6'>Xác nhận đặt phòng</h1>
          
          <div className='flex flex-col lg:flex-row gap-6'>
            <div className='lg:w-2/3'>
              <form onSubmit={handleSubmit}>
                {/* Thông tin khách hàng */}
                <div className='bg-white rounded-sm shadow-md p-6 mb-6'>
                  <h2 className='text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#F2A900]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    Thông tin khách hàng
                  </h2>
                  
                  <div className='grid md:grid-cols-2 gap-4'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-1'>
                        Họ và tên <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='text'
                        name='fullName'
                        value={guestInfo.fullName}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-none focus:outline-none focus:ring-1 focus:ring-[#F2A900] ${errors.fullName ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder='Nhập họ và tên'
                      />
                      {errors.fullName && <p className='text-red-500 text-sm mt-1'>{errors.fullName}</p>}
                    </div>
                    
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-1'>
                        Email <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='email'
                        name='email'
                        value={guestInfo.email}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-none focus:outline-none focus:ring-1 focus:ring-[#F2A900] ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder='example@email.com'
                      />
                      {errors.email && <p className='text-red-500 text-sm mt-1'>{errors.email}</p>}
                    </div>
                    
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-1'>
                        Số điện thoại <span className='text-red-500'>*</span>
                      </label>
                      <input
                        type='tel'
                        name='phone'
                        value={guestInfo.phone}
                        onChange={handleInputChange}
                        className={`w-full px-4 py-2 border rounded-none focus:outline-none focus:ring-1 focus:ring-[#F2A900] ${errors.phone ? 'border-red-500' : 'border-gray-300'}`}
                        placeholder='0123456789'
                      />
                      {errors.phone && <p className='text-red-500 text-sm mt-1'>{errors.phone}</p>}
                    </div>
                  </div>
                  
                  <div className='mt-4'>
                    <label className='block text-sm font-medium text-gray-700 mb-1'>
                      Yêu cầu đặc biệt (không bắt buộc)
                    </label>
                    <textarea
                      name='specialRequests'
                      value={guestInfo.specialRequests}
                      onChange={handleInputChange}
                      rows={3}
                      className='w-full px-4 py-2 border border-gray-300 rounded-none focus:outline-none focus:ring-1 focus:ring-[#F2A900]'
                      placeholder='Ví dụ: Phòng tầng cao, giường phụ cho trẻ em...'
                    />
                  </div>
                </div>

                {/* THAY ĐỔI 2: Chỉ hiển thị VnPay */}
                <div className='bg-white rounded-sm shadow-md p-6 mb-6'>
                  <h2 className='text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2'>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-[#F2A900]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                    Phương thức thanh toán
                  </h2>
                  
                  <div className='space-y-3'>
                    {/* Chỉ còn một lựa chọn duy nhất và luôn được chọn */}
                    <label className={`flex items-center p-4 border rounded-none cursor-pointer transition-all border-[#F2A900] bg-orange-50`}>
                      <input
                        type='radio'
                        name='paymentMethod'
                        value='VnPay'
                        checked={paymentMethod === 'VnPay'}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className='w-4 h-4 text-[#F2A900]'
                      />
                      <div className='ml-3'>
                        <p className='font-medium text-gray-800'>Thanh toán VNPay</p>
                        <p className='text-sm text-gray-500'>Thanh toán online qua thẻ ATM/Tài khoản ngân hàng</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Điều khoản */}
                <div className='bg-white rounded-sm shadow-md p-6 mb-6'>
                  <div className='flex items-start gap-3'>
                    <input type='checkbox' className='mt-1 w-4 h-4' required />
                    <p className='text-sm text-gray-600'>
                      Tôi đã đọc và đồng ý với <a href='#' className='text-[#F2A900] underline'>Điều khoản sử dụng</a> và <a href='#' className='text-[#F2A900] underline'>Chính sách bảo mật</a>
                    </p>
                  </div>
                </div>

                {/* Submit Button - Mobile */}
                <div className='lg:hidden'>
                  <button
                    type='submit'
                    disabled={submitting}
                    className={`w-full py-4 text-white font-semibold rounded-sm transition-all flex items-center justify-center gap-2 ${
                      submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#F2A900] hover:bg-[#e09800]'
                    }`}
                  >
                    {submitting ? (
                      <>
                        <div className='animate-spin rounded-full h-5 w-5 border-b-2 border-white'></div>
                        Đang xử lý...
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        Xác nhận đặt phòng
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column - Summary */}
            <div className='lg:w-1/3'>
              <div className='bg-white rounded-sm shadow-md p-6 sticky top-5'>
                <h2 className='text-lg font-semibold text-gray-800 mb-4'>Chi tiết đặt phòng</h2>
                
                <div className='bg-gray-50 rounded-none border border-gray-100 p-4 mb-4'>
                  <p className='font-semibold text-gray-800'>{bookingSession?.hotelName}</p>
                  <div className='grid grid-cols-2 gap-2 mt-2 text-sm'>
                    <div>
                      <p className='text-gray-500'>Nhận phòng</p>
                      <p className='font-medium'>{formatDate(bookingSession?.checkIn)}</p>
                    </div>
                    <div>
                      <p className='text-gray-500'>Trả phòng</p>
                      <p className='font-medium'>{formatDate(bookingSession?.checkOut)}</p>
                    </div>
                  </div>
                  <p className='text-center mt-2'>
                    <span className='inline-block bg-[#F2A900] text-white text-xs font-semibold px-3 py-1 rounded-none'>
                      {bookingSession?.nights} đêm
                    </span>
                  </p>
                </div>

                <div className='space-y-3 mb-4'>
                  <p className='font-medium text-gray-700'>Phòng đã chọn ({bookingSession?.rooms?.length})</p>
                  {bookingSession?.rooms?.map((room, idx) => (
                    <div key={`${room.roomTypeId}-${room.index}`} className='flex justify-between text-sm py-2 border-b border-dashed'>
                      <div>
                        <p className='font-medium text-gray-800'>{room.roomTypeName}</p>
                        <p className='text-gray-500'>{room.adults} NL, {room.children} TE</p>
                      </div>
                      <p className='text-[#F2A900] font-medium'>{formatCurrency(room.totalRoomPrice)}</p>
                    </div>
                  ))}
                </div>

                <div className='space-y-2 pt-4 border-t'>
                  <div className='flex justify-between text-sm'>
                    <span className='text-gray-600'>Tiền phòng:</span>
                    <span>{formatCurrency(bookingSession?.totalRoomPrice)}</span>
                  </div>
                  {bookingSession?.totalExtraAdultFee > 0 && (
                    <div className='flex justify-between text-sm'>
                      <span className='text-gray-600'>Phụ thu người lớn:</span>
                      <span className='text-orange-500'>{formatCurrency(bookingSession.totalExtraAdultFee)}</span>
                    </div>
                  )}
                  {bookingSession?.totalExtraChildFee > 0 && (
                    <div className='flex justify-between text-sm'>
                      <span className='text-gray-600'>Phụ thu trẻ em:</span>
                      <span className='text-orange-500'>{formatCurrency(bookingSession.totalExtraChildFee)}</span>
                    </div>
                  )}
                </div>

                <div className='flex justify-between items-center pt-4 mt-4 border-t'>
                  <span className='text-lg font-semibold'>Tổng cộng</span>
                  <span className='text-2xl font-bold text-[#F2A900]'>{formatCurrency(bookingSession?.totalPrice)}</span>
                </div>
                <p className='text-xs text-gray-500 text-right mt-1'>Đã bao gồm thuế và phí</p>

                <button
                  type='submit'
                  form='checkoutForm'
                  onClick={handleSubmit}
                  disabled={submitting}
                  className={`hidden lg:flex w-full mt-6 py-4 text-white font-semibold rounded-sm transition-all items-center justify-center gap-2 ${
                    submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#F2A900] hover:bg-[#e09800]'
                  }`}
                >
                  {submitting ? (
                    <>
                      <div className='animate-spin rounded-full h-5 w-5 border-b-2 border-white'></div>
                      Đang xử lý...
                    </>
                  ) : (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Xác nhận đặt phòng
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage