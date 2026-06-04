import React from 'react';
import { getImageUrl } from '../../utils/cloudinaryHelper';

function RoomTypeCard({ roomType }) {
  if (!roomType) return null;

  // Xử lý ảnh an toàn
  const rawImageUrl = roomType.imageUrls && roomType.imageUrls.length > 0
    ? (roomType.imageUrls[0].imageUrl || roomType.imageUrls[0])
    : null;

  const imageUrl = getImageUrl(rawImageUrl);

  // Format giá tiền
  const price = roomType.pricePerNight || roomType.price || 0;
  const formattedPrice = price.toLocaleString('vi-VN');

  return (
    <div className="group border border-gray-200 bg-white shadow-sm hover:shadow-lg transition-shadow duration-300 flex flex-col h-full rounded-sm overflow-hidden">
      
      {/* 1. Phần hình ảnh */}
      <div className="relative w-full h-56 overflow-hidden">
        <img
          src={imageUrl || 'https://via.placeholder.com/400x300?text=No+Image'}
          alt={roomType.roomTypeCategoryName || roomType.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 cursor-pointer"
        />
      </div>

      {/* 2. Phần nội dung */}
      <div className="p-4 flex flex-col flex-grow justify-between">
        <div>
          {/* Tên phòng */}
          <h3 className="text-lg font-bold text-gray-800 mb-3 line-clamp-2">
            {roomType.roomTypeCategoryName || roomType.name}
          </h3>

          {/* Thông số kỹ thuật (Diện tích & Giường) - Giống mẫu */}
          <div className="flex flex-col gap-2 mb-4 text-sm text-gray-600">
            {/* Diện tích */}
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              <span>{roomType.area || '30'}m²</span>
            </div>

            {/* Loại giường (Nếu API chưa có thì hiển thị fallback hoặc lấy từ mô tả) */}
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" /> 
                {/* Bạn có thể thay icon giường cụ thể hơn nếu muốn */}
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 12V8H4v4a4 4 0 004 4h8a4 4 0 004-4z" />
              </svg>
              <span>{roomType.bedType || '1 giường đôi / 2 giường đơn'}</span>
            </div>
          </div>
        </div>

        {/* 3. Footer: Giá và Nút bấm */}
        <div className="mt-2 pt-3 border-t border-gray-100 flex items-end justify-between">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500">Chỉ từ</span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-yellow-600">
                {formattedPrice} VNĐ
              </span>
              <span className="text-xs text-gray-500">/đêm</span>
            </div>
          </div>

          <button className="bg-blue-900 hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2 rounded shadow-sm transition-colors">
            Đặt ngay
          </button>
        </div>
      </div>
    </div>
  );
}

export default RoomTypeCard;