import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import LocationHotelCard from '../components/LocationHoltelCard.jsx';
import hotelService from '../services/hotelService.js';
import locationService from '../services/locationService.js';
import { SearchX, Home, ChevronRight, ArrowLeft } from 'lucide-react';

const DestinationPage = () => {
    const { cityName } = useParams();
    const navigate = useNavigate();
    const [hotels, setHotels] = useState([]);
    const [locationName, setLocationName] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const decodedCityName = decodeURIComponent(cityName);
                setLocationName(decodedCityName); // Lưu tên để hiển thị tiêu đề
                
                // 1. Fetch Locations
                const locResponse = await locationService.getAll();
                const locations = locResponse.data || [];
                
                const location = locations.find(l => 
                    (l.name && l.name.toLowerCase() === decodedCityName.toLowerCase()) || 
                    (l.Name && l.Name.toLowerCase() === decodedCityName.toLowerCase())
                );
                
                if (location) {
                    const locId = location.id || location.Id || location.LocationId || location.locationId;
                    
                    // 2. Fetch Hotels
                    const response = await hotelService.getAll();
                    const allHotels = response.data || [];
                    
                    const filteredHotels = allHotels.filter(h => 
                        (h.LocationId === locId) || (h.locationId === locId)
                    );
                    setHotels(filteredHotels);
                } else {
                     setHotels([]);
                }

            } catch (error) {
                console.error("Error fetching data", error);
            } finally {
                setLoading(false);
            }
        };

        if (cityName) {
            fetchData();
        }
    }, [cityName]);

    return (
        <div className="min-h-screen bg-gray-50 font-sans py-8">
            <div className="container mx-auto px-4">
                
                {/* --- HEADER SECTION (Thay thế cho Banner) --- */}
                <div className="mb-8">
                    {/* Breadcrumb Navigation */}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                        <Link to="/" className="hover:text-[#C5A365] flex items-center gap-1 transition-colors">
                            <Home size={14}/> Trang chủ
                        </Link>
                        <ChevronRight size={14} />
                        <span className="text-gray-800 font-medium">
                            {locationName}
                        </span>
                    </div>

                    {/* Page Title & Count */}
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-gray-200">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-800 mb-1">
                                Khách sạn tại {locationName}
                            </h1>
                            <p className="text-gray-500">
                                {loading ? 'Đang tải...' : `Tìm thấy ${hotels.length} chỗ nghỉ`}
                            </p>
                        </div>
                    </div>
                </div>

                {/* --- HOTEL LIST CONTENT --- */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <div className="animate-spin rounded-full h-10 w-10 border-4 border-gray-100 border-t-[#C5A365]"></div>
                        <p className="mt-4 text-gray-500 font-medium">Đang tìm phòng tốt nhất cho bạn...</p>
                    </div>
                ) : (
                    <div className="w-full">
                        {hotels.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6">
                                {hotels.map(hotel => (
                                    <div 
                                        key={hotel.hotelId || hotel.HotelId || hotel.id} 
                                        className="transition-transform duration-300 hover:-translate-y-1"
                                    >
                                        <LocationHotelCard hotel={hotel} />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            // Empty State
                            <div className="bg-white rounded-xl shadow-sm py-16 px-4 text-center border border-dashed border-gray-300">
                                <div className="bg-gray-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <SearchX size={40} className="text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Chưa có dữ liệu</h3>
                                <p className="text-gray-500 max-w-md mx-auto mb-6">
                                    Hiện tại chưa có khách sạn nào tại 
                                    <span className="font-bold text-gray-700"> {locationName} </span> 
                                    trong hệ thống.
                                </p>
                                <Link 
                                    to="/" 
                                    className="inline-flex items-center gap-2 bg-[#C5A365] hover:bg-[#b08d55] text-white font-medium py-2.5 px-6 rounded-md transition"
                                >
                                    <ArrowLeft size={18} />
                                    Về trang chủ
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default DestinationPage;