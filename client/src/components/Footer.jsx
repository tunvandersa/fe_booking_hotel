import React from 'react';
import { Facebook, Instagram, Mail, Phone, MapPin, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#00205B] text-white pt-16 pb-8 border-t-4 border-[#C5A365]">
      <div className="container mx-auto px-4">
        
        {/* --- Main Footer Content --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          
          {/* Cột 1: Thông tin thương hiệu */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold tracking-wider text-[#C5A365] uppercase">
              Sen Vang Hotel
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Trải nghiệm kỳ nghỉ đẳng cấp với dịch vụ 5 sao. Chúng tôi cam kết mang lại sự thoải mái và tiện nghi nhất cho hành trình của bạn.
            </p>
            <div className="flex gap-4 pt-2">
                {/* Social Icons */}
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A365] hover:text-white transition-all duration-300">
                    <Facebook size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A365] hover:text-white transition-all duration-300">
                    <Instagram size={20} />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-[#C5A365] hover:text-white transition-all duration-300">
                    <Globe size={20} />
                </a>
            </div>
          </div>

          {/* Cột 2: Liên kết nhanh */}
          <div>
            <h4 className="font-bold text-lg mb-6 relative inline-block">
              Về chúng tôi
              <span className="absolute -bottom-2 left-0 w-12 h-1 bg-[#C5A365] rounded-full"></span>
            </h4>
            <ul className="space-y-3 text-gray-300">
              <li>
                <Link to="/about" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Giới thiệu</Link>
              </li>
              <li>
                <Link to="/rooms" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Hệ thống phòng</Link>
              </li>
              <li>
                <Link to="/services" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Dịch vụ & Tiện ích</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Tuyển dụng</Link>
              </li>
            </ul>
          </div>

          {/* Cột 3: Chính sách */}
          <div>
            <h4 className="font-bold text-lg mb-6 relative inline-block">
              Điều khoản
              <span className="absolute -bottom-2 left-0 w-12 h-1 bg-[#C5A365] rounded-full"></span>
            </h4>
            <ul className="space-y-3 text-gray-300">
              <li>
                <a href="#" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Điều khoản dịch vụ</a>
              </li>
              <li>
                <a href="#" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Chính sách bảo mật</a>
              </li>
              <li>
                <a href="#" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Chính sách hoàn hủy</a>
              </li>
              <li>
                <a href="#" className="hover:text-[#C5A365] hover:translate-x-1 transition-transform inline-block">Câu hỏi thường gặp</a>
              </li>
            </ul>
          </div>

          {/* Cột 4: Liên hệ */}
          <div>
            <h4 className="font-bold text-lg mb-6 relative inline-block">
              Liên hệ
              <span className="absolute -bottom-2 left-0 w-12 h-1 bg-[#C5A365] rounded-full"></span>
            </h4>
            <ul className="space-y-4 text-gray-300">
              <li className="flex items-center gap-3">
                <Phone size={20} className="text-[#C5A365] shrink-0" />
                <span className="font-semibold text-white">1900 1833</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={20} className="text-[#C5A365] shrink-0" />
                <span className="hover:text-[#C5A365] cursor-pointer">info@senvanghotel.vn</span>
              </li>
            </ul>
          </div>

        </div>

        {/* --- Bottom Bar --- */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} Sen Vang Hotel. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
                <span>Designed for Graduation Project</span>
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;