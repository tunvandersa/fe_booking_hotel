import React from 'react';
import { useNavigate } from 'react-router-dom';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Dữ liệu Banner
const banners = [
    {
        id: 1,
        // Ảnh Resort view biển
        image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=2070&auto=format&fit=crop',
        title: 'Trải nghiệm đẳng cấp',
        subtitle: 'Khám phá những khách sạn sang trọng bậc nhất'
    },
    {
        id: 2,
        // Ảnh Resort có hồ bơi (Mới thay)
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?q=80&w=2070&auto=format&fit=crop',
        title: 'Kỳ nghỉ trong mơ',
        subtitle: 'Tận hưởng từng khoảnh khắc thư giãn'
    },
    {
        id: 3,
        // Ảnh tiệc tối/Chill
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop',
        title: 'Giá tốt nhất',
        subtitle: 'Ưu đãi đặc biệt cho thành viên mới'
    }
];

// Dữ liệu Điểm đến (Đã fix ảnh Hà Nội)
const destinations = [
  {
    id: 1,
    name: 'Hà Nội',
    // Đổi sang ảnh Hồ Gươm/Phố cổ chất lượng cao
    image: 'https://images.unsplash.com/photo-1616486410185-81af2d32a2af?q=80&w=386&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    description: 'Thủ đô ngàn năm văn hiến',
  },
  {
    id: 2,
    name: 'Hồ Chí Minh',
    image: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?q=80&w=1000&auto=format&fit=crop',
    description: 'Thành phố năng động',
  },
  {
    id: 3,
    name: 'Quảng Ninh',
    image: 'https://images.unsplash.com/photo-1528127269322-539801943592?q=80&w=1000&auto=format&fit=crop',
    description: 'Di sản thiên nhiên thế giới',
  },
  {
    id: 4,
    name: 'Đà Nẵng',
    image: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?q=80&w=1000&auto=format&fit=crop',
    description: 'Thành phố đáng sống',
  },
];

const HomePage = () => {
    const navigate = useNavigate();

    const handleCityClick = (city) => {
        navigate(`/destination/${encodeURIComponent(city.name)}`);
    };

    const settings = {
        dots: true,
        infinite: true,
        speed: 1000,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 5000,
        arrows: false,
        fade: true,
        pauseOnHover: false
    };

  return (
    <div className="min-h-screen bg-white flex flex-col font-sans">
      
      {/* --- SECTION 1: HERO SLIDER --- */}
      <section className="w-full relative h-[500px] md:h-[600px] overflow-hidden">
        <Slider {...settings} className="h-full">
            {banners.map((banner) => (
                <div key={banner.id} className="relative h-[500px] md:h-[600px] w-full outline-none">
                    <img 
                        src={banner.image} 
                        alt={banner.title} 
                        className="w-full h-full object-cover animate-kenburns" // Thêm hiệu ứng zoom nhẹ nếu muốn
                    />
                    {/* Overlay gradient thay vì màu đen phẳng -> trông sâu hơn */}
                    <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/60 flex flex-col items-center justify-center text-center px-4">
                        <div className="animate-fade-in-up">
                            <h2 className="text-4xl md:text-7xl font-bold text-white mb-6 drop-shadow-2xl tracking-widest uppercase font-serif">
                                {banner.title}
                            </h2>
                            <div className="w-24 h-1 bg-[#C5A365] mx-auto mb-6"></div>
                            <p className="text-lg md:text-2xl text-white font-light tracking-wide drop-shadow-md">
                                {banner.subtitle}
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </Slider>
      </section>

      {/* --- SECTION 2: FEATURED DESTINATIONS --- */}
      <section className="w-full py-16 bg-gray-50">
        
        {/* Tiêu đề section được trau chuốt hơn */}
        <div className="text-center mb-12 px-4">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 uppercase tracking-widest mb-3">
                Điểm Đến Nổi Bật
            </h2>
            <p className="text-gray-500 italic text-lg">Lựa chọn hàng đầu cho kỳ nghỉ của bạn tại Việt Nam</p>
        </div>

        {/* Gallery */}
        <div className="w-full max-w-[1920px] mx-auto h-[400px] md:h-[550px]">
            <div className="flex w-full h-full">
                {destinations.map((city) => (
                <div 
                    key={city.id} 
                    onClick={() => handleCityClick(city)}
                    className="relative flex-1 cursor-pointer overflow-hidden border-r border-white/30 last:border-r-0 min-w-[20%] group/item transition-all duration-500 hover:flex-[1.5]"
                >
                    {/* Hình ảnh */}
                    <img
                        src={city.image}
                        alt={city.name}
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover/item:scale-110"
                    />

                    {/* Gradient Overlay: Đậm ở dưới để làm nổi chữ, trong suốt ở trên */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover/item:opacity-90 transition-opacity" />

                    {/* Nội dung Text */}
                    <div className="absolute bottom-0 left-0 w-full p-8 text-center z-20 transform transition-transform duration-500">
                        <h3 className="text-2xl md:text-3xl font-bold text-white uppercase tracking-wider mb-2 drop-shadow-lg">
                            {city.name}
                        </h3>
                        
                        {/* Thanh gạch ngang trang trí */}
                        <div className="h-[2px] w-0 bg-[#C5A365] mx-auto transition-all duration-500 group-hover/item:w-16 mb-4"></div>
                        
                        <p className="text-white/90 text-sm md:text-base font-light opacity-0 group-hover/item:opacity-100 transform translate-y-4 group-hover/item:translate-y-0 transition-all duration-500 delay-100">
                            {city.description}
                        </p>
                    </div>
                </div>
                ))}
            </div>
        </div>
      </section>

      {/* CSS bổ sung cho hiệu ứng động (nếu Tailwind config chưa có) */}
      <style jsx>{`
        @keyframes fade-in-up {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
            animation: fade-in-up 1s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default HomePage;