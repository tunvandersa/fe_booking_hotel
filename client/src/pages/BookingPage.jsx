import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from "react-router-dom";
import SearchFilter from '../components/SearchFilter'
import HotelCard from '../components/booking/HotelCard'
import RoomCard from '../components/booking/RoomCard'
import BookingSummary from '../components/booking/BookingSummary'
import searchService from '../services/searchService'
import bookingService from '../services/bookingService'

const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const [hotels, setHotels] = useState(null);
  const [roomType, setRoomType] = useState([]);
  const navigate = useNavigate();
  const [showBookingDetails, setShowBookingDetails] = useState({});
  const [roomNumber, setRoomNumber] = useState({});
  const [hotelSearch, setHotelSearch] = useState([]);
  const [guestCounts, setGuestCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const [bookingSession, setBookingSession] = useState(null);
  const [addingRoom, setAddingRoom] = useState(false);

  // Lấy session booking khi load trang
  useEffect(() => {
    fetchBookingSession();
  }, []);

  useEffect(() => {
    const hotelId = searchParams.get('hotelId');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const roomNumberParam = searchParams.get('roomNumber');
    const voucherCode = searchParams.get('voucherCode');

    if (hotelId && checkIn && checkOut) {
      handleSearchFromUrl({
        HotelId: hotelId,
        CheckIn: checkIn,
        CheckOut: checkOut,
        RoomNumber: roomNumberParam ? parseInt(roomNumberParam) : 1,
        VoucherCode: voucherCode || ''
      });
    }
  }, [searchParams]);

  const fetchBookingSession = async () => {
    try {
      const response = await bookingService.getBookingSession();
      if (response.data) {
        setBookingSession(response.data);
      }
    } catch (error) {
      console.error('Error fetching booking session:', error);
    }
  };

  const handleSearchFromUrl = async (params) => {
    setLoading(true);
    try {
      const response = await searchService.searchHotels(params);
      console.log("response", response.data);
      if (response.data && response.data.length > 0) {
        setHotels(response.data[0]);
      }
    } catch (error) {
      console.error('Error searching hotels:', error);
      setHotels(null);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
  };

  const searchResult = (hotel) => {
    setHotels(hotel[0]);
  }

  const toggleBookingDetails = (roomTypeId) => {
    setShowBookingDetails(prev => ({
      ...prev,
      [roomTypeId]: !prev[roomTypeId]
    }));
  };

  const handleRoomNumberChange = (roomTypeId, value) => {
    setRoomNumber(prev => ({
      ...prev,
      [roomTypeId]: value,
    }));
    
    const newGuestCounts = { ...guestCounts };
    if (!newGuestCounts[roomTypeId]) {
      newGuestCounts[roomTypeId] = {};
    }
    
    for (let i = 0; i < value; i++) {
      if (!newGuestCounts[roomTypeId][i]) {
        newGuestCounts[roomTypeId][i] = {
          adults: 2,
          children: 0,
          infants: 0
        };
      }
    }
    setGuestCounts(newGuestCounts);
  };

  const handleAdultsChange = (roomTypeId, roomIndex, value) => {
    setGuestCounts(prev => ({
      ...prev,
      [roomTypeId]: {
        ...prev[roomTypeId],
        [roomIndex]: {
          ...prev[roomTypeId]?.[roomIndex],
          adults: parseInt(value)
        }
      }
    }));
  };

  const handleChildrenChange = (roomTypeId, roomIndex, value) => {
    setGuestCounts(prev => ({
      ...prev,
      [roomTypeId]: {
        ...prev[roomTypeId],
        [roomIndex]: {
          ...prev[roomTypeId]?.[roomIndex],
          children: parseInt(value)
        }
      }
    }));
  };

  const handleInfantsChange = (roomTypeId, roomIndex, value) => {
    setGuestCounts(prev => ({
      ...prev,
      [roomTypeId]: {
        ...prev[roomTypeId],
        [roomIndex]: {
          ...prev[roomTypeId]?.[roomIndex],
          infants: parseInt(value)
        }
      }
    }));
  };
  
  const handleAddRoomToSession = async (room, roomIndex) => {
    if (addingRoom) return;
    
    setAddingRoom(true);
    try {
      const guests = guestCounts[room.roomTypeId]?.[roomIndex] || {
        adults: 2,
        children: 0,
        infants: 0
      };

      const checkIn = searchParams.get('checkIn');
      const checkOut = searchParams.get('checkOut');

      const requestData = {
        hotelId: hotels.hotelId,
        checkIn: checkIn,
        checkOut: checkOut,
        roomTypeId: room.roomTypeId,
        roomIndex: roomIndex,
        adults: guests.adults,
        children: guests.children,
        infants: guests.infants
      };

      console.log("Adding room to session:", requestData);

      const response = await bookingService.addRoomToSession(requestData);
      
      if (response.data) {
        setBookingSession(response.data);
        alert(`Đã thêm phòng ${room.typeName} vào danh sách đặt phòng!`);
      }
    } catch (error) {
      console.error('Error adding room to session:', error);
      const errorMessage = error.response?.data?.message || 'Có lỗi xảy ra khi thêm phòng';
      alert(errorMessage);
    } finally {
      setAddingRoom(false);
    }
  };

  const handleRemoveRoom = async (roomTypeId, roomIndex) => {
    try {
      const requestData = {
        roomTypeId: roomTypeId,
        roomIndex: roomIndex
      };

      console.log("Removing room from session:", requestData);

      const response = await bookingService.removeRoomFromSession(requestData);
      
      if (response.data) {
        setBookingSession(response.data);
      }
    } catch (error) {
      console.error('Error removing room from session:', error);
      alert('Có lỗi xảy ra khi xóa phòng');
    }
  };

  const handleClearSession = async () => {
    try {
      await bookingService.clearBookingSession();
      setBookingSession(null);
    } catch (error) {
      console.error('Error clearing session:', error);
    }
  };

  return (
    <div className=' bg-gray-100 container mx-auto'>
      <div className='mt-3'>
        <SearchFilter bgColor={"white"} resultSearch={searchResult} />
      </div>
      
      {hotels && <HotelCard hotels={hotels} />}

      <div className='bg-white rounded-lg shadow-md flex p-4 mt-5 '>
        <p>Vui lòng chọn phòng</p>
      </div>

      <div className='flex'>
        <div className='w-full mt-5'>
          {hotels?.availableRoomTypes && hotels.availableRoomTypes.map((room, index) => (
            <RoomCard
              key={room.roomTypeId}
              room={room}
              index={index}
              showBookingDetails={showBookingDetails}
              toggleBookingDetails={toggleBookingDetails}
              roomNumber={roomNumber}
              guestCounts={guestCounts}
              handleRoomNumberChange={handleRoomNumberChange}
              handleAdultsChange={handleAdultsChange}
              handleChildrenChange={handleChildrenChange}
              handleInfantsChange={handleInfantsChange}
              handleAddRoomToSession={handleAddRoomToSession}
              addingRoom={addingRoom}
            />
          ))}
        </div>

        <BookingSummary 
          bookingSession={bookingSession}
          onRemoveRoom={handleRemoveRoom}
          onClearSession={handleClearSession}
          formatCurrency={formatCurrency}
        />
      </div>
    </div>
  )
}

export default BookingPage