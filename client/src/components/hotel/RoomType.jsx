import React from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import NextArrow from "../NextArrow";
import PreviousArrow from "../PreviousArrow";
import RoomTypeCard from "./RoomTypeCard";

const SimpleSlider = ({ roomTypes }) => {
  if (!roomTypes || roomTypes.length === 0) {
      return null;
  }

  // 2. Cấu hình Settings cho Slider
  const settings = {
    dots: true,
    infinite: roomTypes.length > 3,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 1,
    nextArrow: <NextArrow />,
    prevArrow: <PreviousArrow />,
    responsive: [
      {
        breakpoint: 1025,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: roomTypes.length > 2,
        },
      },
      {
        breakpoint: 769,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
          infinite: roomTypes.length > 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
          infinite: roomTypes.length > 1,
        },
      },
    ],
  };

  return (
    <div className="mt-10 relative px-4">
      <h2 className="text-2xl font-bold mb-4">Các loại phòng</h2>
      
      <Slider {...settings}>
        {roomTypes.map((roomType) => (
            <div key={roomType.id} className="px-2 h-full">
                <RoomTypeCard roomType={roomType} />
            </div>
        ))}
      </Slider>
    </div>
  );
};

export default SimpleSlider;