import React, { useState } from 'react'
import { getImageUrl, getThumbnailUrl } from '../../utils/cloudinaryHelper.js';

const HotelCard = ({ hotels }) => {

  const imageSrc = getThumbnailUrl(hotels?.hotelImage?.[0]?.imageUrl, 300, 200);

  return (
    <div className="space-y-6 mt-5">
      <div className="bg-white rounded-lg shadow-md overflow-hidden flex p-4">
        <div className="relative w-1/4 bg-gray-100 rounded">
          <img
            src={imageSrc}
            className="w-full h-full object-cover rounded"
            alt={hotels?.hotelName}
          />
        </div>

        <div className="px-6 flex-1 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-black flex mb-2">
              {hotels?.hotelName}
            </h2>
            <div className="flex items-start gap-2 text-gray-600 mb-3">
              <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <p className="text-sm leading-relaxed">{hotels.address}</p>
            </div>
            {hotels?.phone && (
              <div className="flex mb-2 gap-2 items-center">
                <span className="material-icons text-gray-500 text-base">phone</span>
                <p className="text-gray-500 text-sm">Điện thoại: {hotels?.phone}</p>
              </div>
            )}
            {/* <div className="flex items-center gap-1 mt-2">
              <span className="text-[#f2aa00] font-bold">{hotels?.rating || 0}</span>
              <span className="material-icons text-[#f2aa00] text-sm">star</span>
            </div> */}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HotelCard
