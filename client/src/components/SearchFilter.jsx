import React, { useState, useRef, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { format, parse } from 'date-fns';
import { vi } from 'date-fns/locale';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import hotelService from '../services/hotelService';
import Select from 'react-select';
import { useNavigate, useSearchParams } from 'react-router-dom';

const SearchBar = ({ bgColor, textColor, locations, resultSearch }) => {
  const navigate = useNavigate(); // Hook chuyển trang
  const [searchParams] = useSearchParams();
  const pickerRef = useRef(null);

  // 1. State: Gom nhóm state để code gọn hơn (Optional)
  const [isOpenDate, setIsOpenDate] = useState(false);
  const [hotels, setHotels] = useState([]);

  // State Form Data - Khởi tạo từ URL params nếu có
  const [formData, setFormData] = useState({
    hotelId: searchParams.get('hotelId') || "",
    locationId: searchParams.get('locationId') || "",
    rooms: searchParams.get('roomNumber') || 1,
    voucher: searchParams.get('voucherCode') || "",
    dateRange: [
      {
        startDate: searchParams.get('checkIn') ? parse(searchParams.get('checkIn'), 'yyyy-MM-dd', new Date()) : new Date(),
        endDate: searchParams.get('checkOut') ? parse(searchParams.get('checkOut'), 'yyyy-MM-dd', new Date()) : new Date(),
        key: 'selection'
      }
    ]
  });

  // Cập nhật formData khi searchParams thay đổi
  useEffect(() => {
    const hotelId = searchParams.get('hotelId');
    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const roomNumber = searchParams.get('roomNumber');
    const voucherCode = searchParams.get('voucherCode');

    if (hotelId || checkIn || checkOut) {
      setFormData(prev => ({
        ...prev,
        hotelId: hotelId || prev.hotelId,
        rooms: roomNumber || prev.rooms,
        voucher: voucherCode || prev.voucher,
        dateRange: [
          {
            startDate: checkIn ? parse(checkIn, 'yyyy-MM-dd', new Date()) : prev.dateRange[0].startDate,
            endDate: checkOut ? parse(checkOut, 'yyyy-MM-dd', new Date()) : prev.dateRange[0].endDate,
            key: 'selection'
          }
        ]
      }));
    }
  }, [searchParams]);

  // 2. Fetch danh sách khách sạn
  useEffect(() => {
    const fetchHotels = async () => {
      try {
        const response = await hotelService.getAll();
        setHotels(response.data || []); // Fallback mảng rỗng nếu api lỗi
      } catch (error) {
        console.error('Error fetching hotels:', error);
      }
    };
    fetchHotels();
  }, []);

  // 3. Xử lý click outside (Đóng lịch)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        setIsOpenDate(false);
      }
    };
    if (isOpenDate) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpenDate]);

  // 4. Các hàm xử lý thay đổi (Handlers)
  const handleDateChange = (item) => {
    setFormData(prev => ({ ...prev, dateRange: [item.selection] }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = async () => {
    // Validation: Kiểm tra dữ liệu trước khi gửi
    if (!formData.hotelId && !formData.locationId) {
      alert("Vui lòng chọn địa điểm nghỉ dưỡng!");
      return;
    }

    const params = {
      checkIn: format(formData.dateRange[0].startDate, 'yyyy-MM-dd'),
      checkOut: format(formData.dateRange[0].endDate, 'yyyy-MM-dd'),
      roomNumber: parseInt(formData.rooms),
      voucherCode: formData.voucher
    };

    if (formData.hotelId) params.hotelId = formData.hotelId;
    if (formData.locationId) params.locationId = formData.locationId;

    const queryString = new URLSearchParams(params).toString();
    
    // Nếu đang ở trang booking, cập nhật URL của trang booking
    const currentPath = window.location.pathname;
    if (currentPath.includes('/booking')) {
      navigate(`/booking?${queryString}`);
    } else {
      navigate(`/search?${queryString}`);
    }
  };

  const groupedOptions = [
    {
      label: "Khách sạn",
      options: hotels?.map(hotel => ({ value: hotel.id, label: hotel.name, type: 'hotel' })) || []
    },
    {
      label: "Địa điểm",
      options: locations?.map(location => ({ value: location.id, label: location.name, type: 'location' })) || []
    }
  ];
  const handleChangeSelect = (selectedOption) => {
    if (!selectedOption) { 
      setFormData(prev => ({ ...prev, hotelId: "", locationId: "" }));
      return; 
    }
    if (selectedOption.type === 'hotel') {
      setFormData(prev => ({ ...prev, hotelId: selectedOption.value, locationId: "" }));
    }
    if (selectedOption.type === 'location') {
      setFormData(prev => ({ ...prev, locationId: selectedOption.value, hotelId: "" }));
    }
  }

  return (
    <div style={{ backgroundColor: bgColor }} className="py-6 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">

          {/* 1. Chọn Khách sạn */}
          <div className="flex flex-col">
            <label className={`${textColor} text-sm mb-2 font-medium`}>Bạn muốn nghỉ dưỡng ở đâu?</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none z-10">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
              </span>

              <Select
                options={groupedOptions}
                onChange={handleChangeSelect}
                placeholder="Chọn địa điểm"
                isSearchable={true}
                isClearable={true}
                className="react-select-container"
                classNamePrefix="react-select"
                styles={{
                  control: (base) => ({
                    ...base,
                    paddingLeft: '32px',
                    borderRadius: '6px',
                    borderColor: '#d1d5db',
                    boxShadow: 'none',
                    height: '50px',
                    backgroundColor: '#ffffff',
                    '&:hover': {
                      borderColor: '#3b82f6'
                    },
                    '&:focus-within': {
                      borderColor: '#3b82f6',
                      boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.1)'
                    }
                  }),

                  menuList: (base) => ({
                    ...base,
                    maxHeight: '200px'
                  }),
                  group: (base) => ({
                    ...base,
                    paddingTop: '8px',
                    paddingBottom: '8px'
                  }),
                  
                }}
              />
            </div>
          </div>

          {/* 2. Chọn Ngày (Date Range) */}
          <div className="flex flex-col relative" ref={pickerRef}>
            <label className={`${textColor} text-sm mb-2 font-medium`}>Ngày nhận - trả phòng</label>
            <div className="relative" onClick={() => setIsOpenDate(!isOpenDate)}>
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </span>
              <input
                type="text"
                readOnly
                className="w-full pl-10 pr-3 py-3 rounded border border-gray-300 bg-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                value={`${format(formData.dateRange[0].startDate, 'dd/MM/yyyy')} - ${format(formData.dateRange[0].endDate, 'dd/MM/yyyy')}`}
              />
            </div>

            {isOpenDate && (
              <div className="absolute top-full left-0 mt-2 z-50 bg-white rounded-lg shadow-xl overflow-hidden border border-gray-200">
                <DateRange
                  editableDateInputs={true}
                  onChange={handleDateChange}
                  moveRangeOnFirstSelection={false}
                  ranges={formData.dateRange}
                  months={2}
                  direction="horizontal"
                  minDate={new Date()}
                  rangeColors={['#EAB308']} // Màu vàng cho hợp với nút Search
                  locale={vi} // (Optional) Tiếng Việt
                />
              </div>
            )}
          </div>

          {/* 3. Số phòng (Input Number) */}
          <div className="flex flex-col">
            <label className={`${textColor} text-sm mb-2 font-medium`}>Số phòng</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
              </span>
              <input
                type="number" // Đổi thành number
                min="1"
                max="10"
                name="rooms"
                className="w-full pl-10 pr-3 py-3 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                value={formData.rooms}
                onChange={handleInputChange}
              />
            </div>
          </div>

          {/* 4. Voucher (Đã kết nối State) */}
          <div className="flex flex-col">
            <label className={`${textColor} text-sm mb-2 font-medium`}>Mã khuyến mãi</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
              </span>
              <input
                type="text"
                name="voucher"
                placeholder="Nhập mã..."
                className="w-full pl-10 pr-3 py-3 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                value={formData.voucher} // Kết nối state
                onChange={handleInputChange} // Kết nối hàm change
              />
            </div>
          </div>

          {/* 5. Nút tìm kiếm */}
          <div className="flex flex-col">
            <button
              onClick={handleSearch}
              className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-3 rounded flex items-center justify-center gap-2 transition-colors shadow-md active:scale-95 transform duration-150"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
              TÌM KIẾM
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

export default SearchBar;