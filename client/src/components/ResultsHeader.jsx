import React from 'react';

function ResultsHeader({ totalResults, searchLocation, onSortChange }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow-sm mb-6">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-600">
            CÓ <span className="font-bold text-green-600">{totalResults} KHÁCH SẠN GẦN</span>/ TẠI{' '}
            <span className="font-bold text-green-600">"{searchLocation}"</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
          </svg>
          <span className="text-sm text-gray-700 mr-2">Sắp xếp:</span>
          <select 
            onChange={(e) => onSortChange(e.target.value)} 
            className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="priceAsc">Giá tăng dần</option>
            <option value="priceDesc">Giá giảm dần</option>
          </select>
        </div>
      </div>
    </div>
  );
}

export default ResultsHeader;
