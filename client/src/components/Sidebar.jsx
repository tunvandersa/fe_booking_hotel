import React, { useState } from 'react';

function Sidebar() {
  const [selectedBrands, setSelectedBrands] = useState([]);

  const brands = [
    { id: 'luxury', name: 'Luxury', color: 'bg-yellow-500' },
    { id: 'grand', name: 'Grand', color: 'bg-yellow-500' },
    { id: 'holiday', name: 'Holiday', color: 'bg-yellow-500' },
    { id: 'muongthanh', name: 'Mường Thanh', color: 'bg-yellow-500' }
  ];

  const toggleBrand = (brandId) => {
    setSelectedBrands(prev => 
      prev.includes(brandId) 
        ? prev.filter(id => id !== brandId)
        : [...prev, brandId]
    );
  };

  return (
    <div className="w-80 bg-white p-6 rounded-lg shadow-sm">
      {/* Results Section */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-2">Kết quả</h3>
        <div className="h-px bg-gray-200 mb-4"></div>
      </div>

      {/* Brand Filter Section */}
      <div>
        <h3 className="text-lg font-bold text-gray-800 mb-4">Thương hiệu</h3>
        <div className="space-y-3">
          {brands.map(brand => (
            <label key={brand.id} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.id)}
                  onChange={() => toggleBrand(brand.id)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded ${brand.color} flex items-center justify-center transition-all ${
                  selectedBrands.includes(brand.id) ? 'opacity-100' : 'opacity-60 group-hover:opacity-80'
                }`}>
                  {selectedBrands.includes(brand.id) && (
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              </div>
              <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors">
                {brand.name}
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
