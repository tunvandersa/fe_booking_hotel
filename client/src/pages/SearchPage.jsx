import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchFilter.jsx';
import HotelCard from '../components/HotelCard.jsx';
import ResultsHeader from '../components/ResultsHeader.jsx';
import hotelService from '../services/hotelService.js';
import searchService from '../services/searchService.js';
import locationService from '../services/locationService.js';


function SearchPage() {
  const [hotels, setHotels] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchParams] = useSearchParams();
  const [sortedHotels, setSortedHotels] = useState([]);

  // Xử lý search từ URL params
  useEffect(() => {
    const hotelId = searchParams.get('hotelId');
    const locationId = searchParams.get('locationId');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const roomNumber = searchParams.get('roomNumber');
    const voucherCode = searchParams.get('voucherCode');

    // Nếu có params trên URL, thực hiện tìm kiếm
    if ((hotelId || locationId) && checkIn && checkOut) {
      const searchRequest = {
        CheckIn: checkIn,
        CheckOut: checkOut,
        RoomNumber: roomNumber ? parseInt(roomNumber) : 1,
        VoucherCode: voucherCode || ''
      };
      if (hotelId) searchRequest.HotelId = hotelId;
      if (locationId) searchRequest.LocationId = locationId;

      handleSearchFromUrl(searchRequest);
    }
  }, [searchParams]);

  const handleSearchFromUrl = async (params) => {
    setLoading(true);
    try {
      const response = await searchService.searchHotels(params);
      const data = response.data || [];
      setHotels(data);
      setSortedHotels(data);
    } catch (error) {
      console.error('Error searching hotels:', error);
      setHotels([]);
      setSortedHotels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const response = await locationService.getAll();
        setLocations(response.data || []);
      } catch (error) {
        console.error('Error fetching locations:', error);
      }
    };
    fetchLocations();
  },[]);

  const resultSearch = (hotels) => {
    setHotels(hotels);
    setSortedHotels(hotels);
  };

  const handleSortChange = (sortType) => {
    let sorted = [...hotels];
    if (sortType === 'priceAsc') {
        sorted.sort((a, b) => (a.minPrice || 0) - (b.minPrice || 0));
    } else if (sortType === 'priceDesc') {
        sorted.sort((a, b) => (b.minPrice || 0) - (a.minPrice || 0));
    }
    setSortedHotels(sorted);
  };

  // Get current location name for ResultsHeader
  const locationId = searchParams.get('locationId');
  const currentLocation = locations.find(loc => loc.id == locationId)?.name || 'địa điểm đã chọn';

  return (
    <div className='min-h-screen bg-gray-100'>
      <SearchBar bgColor="#002864" textColor="text-white" resultSearch={resultSearch} locations={locations} />
      <div className="container mx-auto px-4 py-6 flex gap-6">
        <div className="flex flex-col w-full gap-6">
          {loading && <p className="text-center text-gray-600">Đang tải...</p>}
          {!loading && sortedHotels.length === 0 && (
            <p className="text-gray-600">Không có khách sạn nào phù hợp với tìm kiếm của bạn.</p>
          )}

           {!loading && sortedHotels.length > 0 && (
               <>
                 <ResultsHeader 
                    totalResults={sortedHotels.length} 
                    searchLocation={currentLocation} 
                    onSortChange={handleSortChange} 
                 />
                 {sortedHotels.map(hotel => (
                    <HotelCard key={hotel.id} hotel={hotel} />
                  ))}
               </>
          )}
        </div>
      </div>
    </div>
  )
}

export default SearchPage