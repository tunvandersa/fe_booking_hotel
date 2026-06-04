import React from 'react';
import { getImageUrl } from '../utils/cloudinaryHelper';
import { useNavigate } from 'react-router-dom';
const LocationHotelCard = ({ hotel }) => {
    const navigate = useNavigate();
    const hotelName = hotel?.name || hotel?.hotelName || 'Tên khách sạn';
    
    let imageUrl = '';
    if (hotel?.imageUrls && hotel.imageUrls.length > 0) {
        imageUrl = getImageUrl(hotel.imageUrls[0]);
        
    } else if (hotel?.hotelImage && hotel.hotelImage.length > 0) {
        imageUrl = getImageUrl(hotel.hotelImage[0]?.imageUrl);
    } else if (hotel?.image) {
        imageUrl = getImageUrl(hotel.image);
    } else {
        imageUrl = 'https://via.placeholder.com/300x200?text=No+Image'; // Fallback
    }
    const onClick = () => {
        navigate(`/hotel/${hotel.id || hotel.id}`);
    }
    return (
        <div className='flex flex-col w-[300px]' onClick={onClick}>
            <div className='overflow-hidden shadow-md h-[200px] w-full bg-gray-200'>
                <img
                    src={imageUrl}
                    alt={hotelName}
                    className="w-full h-full object-cover transform hover:scale-110 duration-300 cursor-pointer"
                />
            </div>
             <div className="mt-2 text-center px-1">
                <h3 className="text-lg font-semibold text-gray-800 truncate" title={hotelName}>
                    {hotelName}
                </h3>
            </div>
        </div>
    );
};

export default LocationHotelCard;