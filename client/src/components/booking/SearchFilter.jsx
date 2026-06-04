import React from 'react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const SearchFilter = () => {
  return (
    <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 justify-center items-center">
        <div className="min-h-[90px]">
          <label className="text-black mb-2 block text-sm h-8">Bạn muốn nghỉ dưỡng ở đâu ?</label>
          <div className="relative h-[42px] flex items-center justify-center">
            <span className="absolute left-3 flex text-gray-400">
              <span className="material-icons text-[20px]">location_on</span>
            </span>
            <select
              className="w-full h-full pl-10  outline-none text-sm bg-white appearance-none  border border-gray-300 "
            >
              <option value="" disabled >
                Chọn khách sạn
              </option>
              
            </select>
            <span className="absolute right-3 bottom-1 text-gray-400">
              <span className="material-icons text-[20px]">arrow_drop_down</span>
            </span>
          </div>
        </div>

        <div className="min-h-[90px] ">
          <label className="text-black mb-2 block text-sm h-8">Ngày nhận</label>
          <div className="relative w-full h-[42px] flex justify-center items-center border border-gray-300 bg-white">
            <span className="absolute left-3 flex text-gray-400">
              <span className="material-icons text-xl">calendar_today</span>
            </span>
            <DatePicker
              className="max-w-[75px] h-[40px]  text-sm rounded outline-none tranform translate-x-5"
        
      
              placeholderText="Ngày nhận"
              dateFormat="dd/MM/yyyy"
            />
          </div>
        </div>

        <div className="min-h-[90px] ">
          <label className="text-black mb-2 block text-sm h-8">Ngày trả</label>
          <div className="relative w-full h-[42px] flex justify-center items-center  border border-gray-300 bg-white">
            <span className="absolute left-3 flex text-gray-400">
              <span className="material-icons text-xl">calendar_today</span>
            </span>
            <DatePicker
              className="max-w-[75px] h-[40px] text-sm rounded outline-none translate-x-5 py-2"
        
              placeholderText="Ngày trả"
              dateFormat="dd/MM/yyyy"
            />
          </div>
        </div>

        <div className="min-h-[90px]">
          <label className="text-black mb-2 block text-sm h-8">Số phòng</label>
          <div className="relative h-[42px] flex justify-center items-center">
            <span className="absolute left-3 flex text-gray-400">
              <span className="material-icons text-[20px]">home</span>
            </span>
            <input
              type="number"
              className="w-full h-full px-2 pl-10 border border-gray-300 text-sm"
 
              min={1}

            />
          </div>
        </div>

        <div className="min-h-[90px] flex items-center justify-center pt-8 ">
          <button  className="w-full h-[42px] bg-yellow-500 text-white hover:bg-yellow-600 flex items-center justify-center gap-2 text-sm font-medium">
            <span className="material-icons text-[20px]">search</span>
            TÌM KIẾM
          </button>
        </div>
      </div>
    </div>
  )
}

export default SearchFilter
