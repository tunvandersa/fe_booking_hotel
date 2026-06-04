import React, { createContext, useState, useEffect } from "react";

// Tạo Context
export const HotelContext = createContext();

// Provider Component
export function HotelProvider({ children }) {
  const [selectedHotel, setSelectedHotel] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Khôi phục khách sạn từ localStorage khi component mount
  useEffect(() => {
    const saved = localStorage.getItem("selectedHotel");
    if (saved) {
      try {
        setSelectedHotel(JSON.parse(saved));
      } catch (error) {
        console.error("Lỗi khi đọc selectedHotel từ localStorage:", error);
      }
    }
  }, []);

  // Cập nhật khách sạn và lưu vào localStorage
  const selectHotel = (hotel) => {
    setSelectedHotel(hotel);
    localStorage.setItem("selectedHotel", JSON.stringify(hotel));
  };

  // Xóa khách sạn đã chọn
  const clearHotel = () => {
    setSelectedHotel(null);
    localStorage.removeItem("selectedHotel");
  };

  const value = {
    selectedHotel,
    selectHotel,
    clearHotel,
    isLoading,
    setIsLoading,
  };

  return (
    <HotelContext.Provider value={value}>
      {children}
    </HotelContext.Provider>
  );
}
