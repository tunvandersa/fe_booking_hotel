import React from 'react'
import { getThumbnailUrl } from '../../utils/cloudinaryHelper';

const RoomCard = ({
  room,
  index,
  showBookingDetails,
  toggleBookingDetails,
  roomNumber,
  guestCounts,
  handleRoomNumberChange,
  handleAdultsChange,
  handleChildrenChange,
  handleInfantsChange,
  handleAddRoomToSession,
  addingRoom = false
}) => {
  const formatCurrency = (number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(number);
  };

  const imageSrc = getThumbnailUrl(room?.roomTypeImage?.[0]?.imageUrl, 300, 200);

  return (
    <div key={room.roomTypeId} className="space-y-6 mb-5">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="flex p-4">
          <div className="relative w-2/5">
            <img
              src={imageSrc}
              className="w-full h-[200px] object-cover rounded"
              alt={room.typeName}
            />
          </div>

          <div className="flex flex-col items-start px-6 flex-1">
            <div className="w-full">
              <h2 className="text-2xl font-semibold text-black flex mb-2">
                {room.typeName}
              </h2>
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{room.description}</p>
            
              <div className='flex mt-10 justify-between items-center w-full'>
                <p className='text-xl text-yellow-500 font-bold'>
                  Giá: {formatCurrency(room.pricePerNight)}/đêm
                </p>
                <button
                  className="bg-[#F2A900] text-white px-5 py-2 rounded hover:bg-blue-900 transition-colors"
                  onClick={() => toggleBookingDetails(room.roomTypeId)}
                >
                  {showBookingDetails[room.roomTypeId] ? 'Đóng lại' : 'Chọn phòng'}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className={`transition-all duration-1000 ease-in-out overflow-hidden ${showBookingDetails[room.roomTypeId] ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
            }`}
        >
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="space-y-4 py-8">
              <div className="flex justify-between items-center">
                <div className="space-y-2">
                  <p className="text-sm text-gray-600">Đã bao gồm ăn sáng</p>
                  <p className="text-sm text-gray-600">Không hoàn trả phí khi hủy phòng</p>
                </div>
                <div>
                  <span className="mr-2">Tối đa: {room.maxAdults} Người lớn, {room.maxChildren} Trẻ em</span>
                </div>
                <div>
                  <p className="text-yellow-500 font-bold">{formatCurrency(room.finalPrice || room.pricePerNight)} / đêm</p>
                </div>
                <select 
                  onChange={(e) => handleRoomNumberChange(room.roomTypeId, parseInt(e.target.value))} 
                  className="border rounded p-[7px] border-gray-400"
                  value={roomNumber[room.roomTypeId] || 0}
                >
                  <option value={0}>0 phòng</option>
                  {Array.from({ length: room.availableRooms }).map((_, idx) => (
                    <option key={idx} value={idx + 1}>{idx + 1} phòng</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className='overflow-y-auto max-h-[300px]'>
            {Array.from({ length: roomNumber[room.roomTypeId] || 0 }).map((_, roomIndex) => (
              <div key={roomIndex} className='flex justify-around items-center py-4 bg-white border-t-2 border-gray-200 border-dashed hover:bg-gray-100 '>
                <p>Chọn số người phòng {roomIndex + 1}</p>
                
                <div className='flex-col'>
                  <p className='mb-2 whitespace-nowrap'>Người lớn</p>
                  <select
                    className='border border-black rounded p-1 min-w-[100px]'
                    value={guestCounts[room.roomTypeId]?.[roomIndex]?.adults || 2}
                    onChange={(e) => handleAdultsChange(room.roomTypeId, roomIndex, e.target.value)}
                  >
                    {[...Array(room.maxAdults).keys()].map((num) => (
                      <option key={num + 1} value={num + 1}>{num + 1}</option>
                    ))}
                  </select>
                </div>

                <div className='flex-col'>
                  <p className='mb-2 whitespace-nowrap'>Trẻ em (6-11 tuổi)</p>
                  <select
                    className='border border-black rounded p-1 min-w-[100px]'
                    value={guestCounts[room.roomTypeId]?.[roomIndex]?.children || 0}
                    onChange={(e) => handleChildrenChange(room.roomTypeId, roomIndex, e.target.value)}
                  >
                    {[...Array(room.maxChildren).keys()].map((num) => (
                      <option key={num+1} value={num+1}>{num+1}</option>
                    ))}
                  </select>
                </div>

                <div className='flex-col '>
                  <p className='mb-2 whitespace-nowrap'>Em bé (dưới 6 tuổi)</p>
                  <select 
                    className='border border-black rounded p-1 min-w-[100px]'
                    value={guestCounts[room.roomTypeId]?.[roomIndex]?.infants || 0}
                    onChange={(e) => handleInfantsChange(room.roomTypeId, roomIndex, e.target.value)}
                  >
                    <option value={0}>0</option>
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </div>

                <button
                  className={`text-white px-5 py-2 rounded transition-colors ${
                    addingRoom 
                      ? 'bg-gray-400 cursor-not-allowed' 
                      : 'bg-[#F2A900] hover:bg-blue-900'
                  }`}
                  onClick={() => handleAddRoomToSession(room, roomIndex)}
                  disabled={addingRoom}
                >
                  {addingRoom ? 'Đang thêm...' : 'Thêm phòng'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default RoomCard
