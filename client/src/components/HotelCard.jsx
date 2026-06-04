import React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getThumbnailUrl } from '../utils/cloudinaryHelper.js';


const HotelCard = ({ hotel }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const handleBooking = () => {
    const params = new URLSearchParams(searchParams);
    params.set('hotelId', hotel.HotelId || hotel.hotelId);
    navigate(`/booking?${params.toString()}`);
  };

  const imageSrc = getThumbnailUrl(hotel?.hotelImage[0]?.imageUrl, 300, 200);

  return (
    <div className="flex justify-center">
      <div className="bg-white w-4/5 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
        <div className="flex flex-col md:flex-row p-3">
          <div className="relative md:w-80 h-64 md:h-auto">
            <img
              src={imageSrc}
              alt={hotel.hotelName}
              className="w-full h-full object-cover border rounded-lg"
            />
            <button className="absolute bottom-4 left-4 bg-white/90 hover:bg-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium shadow-md transition-all">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Xem thêm ảnh
            </button>
          </div>
          <div className="flex-1 px-4 ">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{hotel?.hotelName}</h3>
                <div className="flex items-start gap-2 text-gray-600 mb-3">
                  <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="text-sm leading-relaxed">{hotel.address}</p>
                </div>

                {/* <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 rounded">
                      <svg className="w-6 h-6" viewBox="0 0 24 24">
                        <circle cx="5.5" cy="12" r="3.5" fill="#00AA6C" />
                        <circle cx="18.5" cy="12" r="3.5" fill="#00AA6C" />
                        <circle cx="5.5" cy="12" r="2" fill="white" />
                        <circle cx="18.5" cy="12" r="2" fill="white" />
                      </svg>
                    </div>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <div
                          key={i}
                          className={`w-3 h-3 rounded-full ${i < Math.floor(hotel.rating || 0) ? 'bg-teal-500' : 'bg-gray-300'
                            }`}
                        />
                      ))}
                    </div>
                    <div
                      className={`w-3 h-3 rounded-full ${hotel.rating >= 4.5 ? 'bg-teal-500' : 'bg-gray-300'
                        }`}
                    />
                  </div>
                  <span className="text-lg font-bold text-gray-800">
                    {hotel.rating}/5
                  </span>
                  <span className="text-sm text-gray-500">
                    ({hotel.reviewCount} reviews)
                  </span>
                </div> */}
              </div>
              <div className="flex flex-col items-end gap-3">

                <span className="text-gray-500 text-sm">Giá chỉ từ</span>
                <p className="text-2xl font-bold text-[#f2aa00]">
                  {hotel?.minPrice?.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })}
                </p>
                <span className="text-gray-500 text-sm">phòng/đêm</span>

                <button
                  onClick={handleBooking}
                  className="bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-6 rounded transition-colors"
                >
                  ĐẶT PHÒNG
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


export default HotelCard;
