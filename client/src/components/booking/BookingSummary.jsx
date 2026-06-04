import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const BookingSummary = ({ bookingSession, onRemoveRoom, formatCurrency }) => {
  const navigate = useNavigate();
  const [isExpanded, setIsExpanded] = useState(true); // Trạng thái thu gọn/mở rộng

  // Format ngày: dd/MM/yyyy
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB'); // Định dạng dd/mm/yyyy
  };

  const handleBooking = () => {
    if (!bookingSession?.rooms?.length) {
      alert('Vui lòng chọn ít nhất một phòng!');
      return;
    }
    navigate('/checkout');
  };

  const hasRooms = bookingSession?.rooms?.length > 0;
  const nights = bookingSession?.nights || 0;

  return (
    <div className='w-full lg:w-[350px] flex-shrink-0 mt-5 lg:ml-5'>
      <div className='bg-white rounded border border-gray-200 shadow-sm p-4 sticky top-5'>
        
        {/* Header */}
        <h3 className='text-lg font-bold text-gray-800 mb-3'>Thông tin đặt phòng</h3>
        <div className='border-b border-gray-200 mb-3'></div>

        {/* Thông tin Khách sạn & Thời gian */}
        {bookingSession?.hotelName ? (
          <div className='mb-4'>
            <p className='font-bold text-gray-800 text-[15px] mb-1'>
              {bookingSession.hotelName}
            </p>
            <p className='text-sm text-gray-700'>
              {formatDate(bookingSession.checkIn)} - {formatDate(bookingSession.checkOut)} 
              <span className='text-gray-500 ml-1'>
                 ({nights + 1} ngày {nights} đêm)
              </span>
            </p>
          </div>
        ) : (
           <p className="text-sm text-gray-500 italic mb-4">Chưa chọn ngày</p>
        )}

        {/* Đường kẻ đứt nét ngăn cách */}
        <div className='border-b border-dashed border-gray-300 mb-4'></div>

        {/* Tiêu đề phần phòng + Nút thu gọn */}
        <div className='flex justify-between items-center mb-3'>
          <span className='font-bold text-gray-800'>Thông tin phòng</span>
          {hasRooms && (
            <button 
              onClick={() => setIsExpanded(!isExpanded)}
              className='text-sm text-gray-500 flex items-center hover:text-gray-700'
            >
              {isExpanded ? 'Thu gọn' : 'Chi tiết'} 
              <span className='ml-1 text-lg leading-none'>{isExpanded ? '−' : '+'}</span>
            </button>
          )}
        </div>

        {/* Danh sách phòng */}
        <div className={`space-y-4 transition-all duration-300 ${isExpanded ? 'block' : 'hidden'}`}>
          {!hasRooms ? (
            <p className='text-sm text-gray-400 italic'>Chưa có phòng nào được chọn</p>
          ) : (
            bookingSession.rooms.map((room, idx) => (
              <div key={`${room.roomTypeId}-${room.index}`} className='pb-2'>
                {/* Tên phòng */}
                <p className='text-gray-700 text-[15px] mb-1'>
                  <span className='font-bold'>Phòng: {idx + 1}</span> {room.roomTypeName}
                </p>
                
                {/* Promo (Placeholder nếu có dữ liệu promo thì hiển thị ở đây giống ảnh) */}
                {/* <p className='text-[#005F9E] text-sm font-medium mb-1'>[EARLY BIRD 07 - 2026]</p> */}

                {/* Số lượng khách */}
                <p className='text-sm text-gray-600 mb-3'>
                  {room.adults} Người lớn - {room.children} Trẻ em - {room.infants} Em bé
                </p>

                {/* Giá tiền và Nút Hủy */}
                <div className='flex justify-between items-center'>
                  <div>
                     <p className='font-bold text-gray-800 text-[15px]'>
                       {formatCurrency(room.basePrice)} <span className='text-xs font-normal text-gray-500'>/đêm</span>
                     </p>
                     {(room.extraAdultFee > 0 || room.extraChildFee > 0) && (
                        <p className='text-xs text-orange-500'>+ Phụ thu: {formatCurrency(room.extraAdultFee + room.extraChildFee)}</p>
                     )}
                  </div>
                  
                  <button
                    onClick={() => onRemoveRoom(room.roomTypeId, room.index)}
                    className='flex items-center gap-1 border border-gray-400 rounded px-3 py-1 bg-white hover:bg-gray-50 text-gray-700 text-sm transition-colors'
                  >
                    <span className='text-lg leading-none pb-0.5'>×</span> Hủy
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Tổng cộng & Nút đặt */}
        <div className='mt-4 pt-4 border-t border-gray-200'>
          <div className='flex justify-between items-center mb-4'>
            <span className='font-bold text-gray-800'>Tổng cộng</span>
            <span className='font-bold text-lg text-[#F2A900]'>
              {formatCurrency(bookingSession?.totalPrice || 0)}
            </span>
          </div>

          <button
            onClick={handleBooking}
            disabled={!hasRooms}
            className={`w-full py-3 text-white font-bold uppercase rounded text-[15px] transition-colors
              ${hasRooms 
                ? 'bg-[#F2A900] hover:bg-[#d99600]' 
                : 'bg-gray-300 cursor-not-allowed'}`}
          >
            ĐẶT NGAY
          </button>
        </div>

      </div>
    </div>
  );
};

export default BookingSummary;