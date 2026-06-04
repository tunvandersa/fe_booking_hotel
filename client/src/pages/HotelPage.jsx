import React, { useEffect, useState } from 'react'
import SimpleSlider from '../components/hotel/RoomType';
import AmenityList from '../components/hotel/AmenityList';
import { useParams, useNavigate } from 'react-router-dom';
import hotelService from '../services/hotelService';
import { getImageUrl } from '../utils/cloudinaryHelper';

function HotelPage() {
    const { id } = useParams();
    const navigator = useNavigate();
    const [hotel, setHotel] = useState(null);
    const [roomTypes, setRoomTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchHotelData = async () => {
            try {
                if (!id) return;

                // Fetch hotel details
                const hotelRes = await hotelService.getById(id);
                setHotel(hotelRes.data || hotelRes);

                // Fetch room types
                const roomTypesRes = await hotelService.getRoomTypesByHotel(id);
                setRoomTypes(roomTypesRes.data || roomTypesRes);

            } catch (err) {
                console.error("Error fetching hotel data:", err);
                setError("Có lỗi xảy ra khi tải thông tin khách sạn.");
            } finally {
                setLoading(false);
            }
        };

        fetchHotelData();
    }, [id]);

    if (loading) {
        return (
            <div className='flex flex-col gap-2 min-h-screen'>
                <div className="flex justify-center items-center h-64">
                    <p>Đang tải thông tin...</p>
                </div>
            </div>
        );
    }

    if (error || !hotel) {
        return (
            <div className='flex flex-col gap-2 min-h-screen'>
                <div className="flex justify-center items-center h-64">
                    <p>{error || "Không tìm thấy khách sạn."}</p>
                </div>
            </div>
        );
    }

    // Lấy ảnh đầu tiên làm ảnh bìa, nếu không có thì dùng placeholder
    const heroImageUrl = hotel.imageUrls && hotel.imageUrls.length > 0 ? getImageUrl(hotel.imageUrls[0]) : null;

    return (
        <div className='flex flex-col gap-2 pb-10 bg-gray-50'>

            {/* --- NEW: HERO IMAGE SECTION --- */}
            <div className="relative w-full h-[500px]">
                {heroImageUrl ? (
                    <img
                        src={heroImageUrl}
                        alt={hotel.name}
                        className="w-full h-full object-contain"
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-500">
                        Không có hình ảnh
                    </div>
                )}

                {/* Nút xem tất cả ảnh ở góc dưới phải */}
                {hotel.imageUrls && hotel.imageUrls.length > 1 && (
                    <button className="absolute bottom-8 right-8 bg-white/90 hover:bg-white text-gray-800 px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium shadow-sm transition-all backdrop-blur-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                        Xem tất cả hình ảnh ({hotel.imageUrls.length})
                    </button>
                )}
            </div>

            {/* --- MODIFIED: INFO CARD (OVERLAPPING) --- */}
            {/* Thêm 'relative z-10' và margin âm '-mt-16' để chồng lên ảnh */}
            <div className='relative z-10 flex flex-row bg-white rounded-lg m-auto p-6 w-4/5 justify-between shadow-lg -mt-16'>
                <div className='flex flex-col items-start'>
                    <h2 className='font-bold text-3xl text-gray-900 mb-2'>
                        {hotel.name}
                    </h2>
                    <div className="flex items-start gap-2 text-gray-600 mb-3">
                        <svg className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <p className="text-sm leading-relaxed">
                            {hotel.address} {hotel.locationName && ` - ${hotel.locationName}`}
                        </p>
                    </div>
                    <div className='flex gap-4 text-sm text-gray-500'>
                        {hotel.email && (
                            <p>Email: {hotel.email}</p>
                        )}
                        {(hotel.phoneNumber || hotel.phone) && (
                            <p>Hotline: {hotel.phoneNumber || hotel.phone}</p>
                        )}
                    </div>

                </div>
                <div className='flex flex-col items-end justify-between'>
                    <div className='text-right mb-4'>
                        <span className='font-bold text-2xl text-blue-900'>{hotel.rating || 4.5}</span>
                        <span className="text-yellow-500 text-2xl ml-1">★</span>
                        <p className='text-gray-400 text-sm'>(120 đánh giá)</p>
                    </div>
                    <button className='bg-blue-900 hover:bg-blue-800 text-white font-bold py-3 px-8 rounded-md transition-colors shadow-md' onClick={() => navigator(`/search`)}>
                        ĐẶT PHÒNG NGAY
                    </button>
                </div>
            </div>

            {/* --- OLD IMAGE GRID REMOVED HERE --- */}

            <div className='flex flex-row bg-white p-8 gap-10 w-4/5 m-auto mt-8 rounded-lg shadow-sm'>
                <div className='w-3/5'>
                    <h3 className='font-bold text-xl text-gray-900 mb-4'>Giới thiệu</h3>
                    <p className='text-gray-700 leading-relaxed whitespace-pre-line text-justify'>
                        {hotel.description}
                    </p>
                </div>
                <div className='w-2/5 bg-blue-50 flex flex-col p-6 h-fit rounded-lg border border-blue-100'>
                    <h3 className='font-bold text-lg mb-4 text-blue-900'>Ưu đãi đặc biệt</h3>
                    <ul className='space-y-3'>
                        <li className='flex items-start gap-3'>
                            <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            <span className='text-gray-700 text-sm'>Miễn phí hủy phòng trước 18 ngày so với ngày nhận phòng</span>
                        </li>
                        <li className='flex items-start gap-3'>
                            <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            <span className='text-gray-700 text-sm'>Miễn phí ăn sáng cho 02 khách</span>
                        </li>
                        <li className='flex items-start gap-3'>
                            <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            <span className='text-gray-700 text-sm'>Miễn phí sử dụng bể bơi, phòng gym, wifi tốc độ cao</span>
                        </li>
                        <li className='flex items-start gap-3'>
                            <svg className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                            <span className='text-gray-700 text-sm'>Giảm giá 10% dịch vụ spa và nhà hàng</span>
                        </li>
                    </ul>
                </div>
            </div>

            {/* Google Map Section */}
            <div className='w-4/5 m-auto mt-8 bg-white p-6 rounded-lg shadow-sm'>
                <h3 className='font-bold text-xl text-gray-900 mb-4'>Vị trí trên bản đồ</h3>
                <div className="w-full h-[400px] rounded-lg overflow-hidden border border-gray-200">
                    <iframe
                        width="100%"
                        height="100%"
                        id="gmap_canvas"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(hotel.address + (hotel.locationName ? ", " + hotel.locationName : ""))}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        frameBorder="0"
                        scrolling="no"
                        marginHeight="0"
                        marginWidth="0"
                        title="Google Map"
                    ></iframe>
                </div>
            </div>

            <div className='w-full py-8 mt-4'>
                <div className='w-4/5 m-auto'>
                    <SimpleSlider roomTypes={roomTypes} />
                </div>
            </div>

            <div className='w-4/5 m-auto mb-8'>
                <AmenityList amenities={hotel.amenities} />
            </div>

        </div>
    )
}

export default HotelPage