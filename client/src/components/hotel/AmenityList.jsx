import React from 'react'
import { getImageUrl } from '../../utils/cloudinaryHelper';

function AmenityList({ amenities }) {

    if (!amenities || amenities.length === 0) {
        return (
            <div className='my-8'>
                <h3 className="text-2xl font-bold mb-4">Tiện nghi khách sạn</h3>
                <p>Không có thông tin về tiện nghi.</p>
            </div>
        )
    }

    return (
        <div className='my-8'>
             <h3 className="text-2xl font-bold mb-4">Tiện nghi khách sạn</h3>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {amenities.map((amenity) => (
                    <div key={amenity.id || amenity.name} className="flex flex-col items-center p-4 border rounded-lg hover:shadow-md transition-shadow">
                        {(amenity.iconUrl || amenity.icon) && (
                            <img src={getImageUrl(amenity.iconUrl || amenity.icon)} alt={amenity.name} className="w-12 h-12 mb-2 object-contain" />
                        )}
                        <span className="font-semibold text-center">{amenity.name}</span>
                        {amenity.Detail && amenity.Detail.length > 0 && (
                            <div className="text-xs text-gray-500 mt-2 text-center">
                                {amenity.Detail.join(', ')}
                            </div>
                        )}
                    </div>
                ))}
             </div>
        </div>
    )
}

export default AmenityList