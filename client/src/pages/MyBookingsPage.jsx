import React, { useEffect, useState } from 'react';
import bookingService from '../services/bookingService';
import { format, differenceInDays } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function MyBookingsPage() {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    
    const [uModalOpen, setUModalOpen] = useState(false);
    const [upgradeOptions, setUpgradeOptions] = useState(null);
    const [selectedDetailId, setSelectedDetailId] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async () => {
        try {
            const response = await bookingService.getMyBookings();
            setBookings(Array.isArray(response.data) ? response.data : response.data.data || []);
        } catch (error) {
            console.error("Failed to load bookings", error);
            toast.error("Không thể tải danh sách đặt phòng");
        } finally {
            setLoading(false);
        }
    };

    const handleCheckUpgrade = async (detailId) => {
        if (!selectedBooking) return;
        try {
            const response = await bookingService.getAvailableUpgrades(selectedBooking.id, detailId);
            const data = response.data.data || response.data;
            if (!data.options || data.options.length === 0) {
                toast.info("Không có hạng phòng cao cấp hơn còn trống cho đặt phòng này.");
                return;
            }
            setUpgradeOptions(data);
            setSelectedDetailId(detailId);
            setUModalOpen(true);
        } catch (error) {
            console.error("Fetch upgrades error", error);
            toast.error(error.response?.data?.message || "Lỗi khi kiểm tra nâng cấp");
        }
    };
    
    const handleConfirmUpgrade = async (newRoomTypeId) => {
        if (!selectedBooking || !selectedDetailId) return;
        if (!window.confirm("Bạn có chắc chắn muốn nâng cấp? Bạn sẽ được chuyển hướng đến trang thanh toán.")) return;

        try {
            const response = await bookingService.upgradeRoom(selectedBooking.id, {
                bookingDetailId: selectedDetailId,
                newRoomTypeId: newRoomTypeId
            });
            
            const paymentUrl = response.data; // URL from backend
            if (paymentUrl) {
                window.location.href = paymentUrl; // Redirect to Payment
            } else {
                 toast.success("Nâng cấp phòng thành công!");
                 setUModalOpen(false);
                 handleViewDetail(selectedBooking.id);
                 fetchBookings();
            }

        } catch (error) {
            console.error("Upgrade error", error);
            toast.error(error.response?.data?.message || "Nâng cấp thất bại");
        }
    };

    const handleViewDetail = async (id) => {
        setDetailLoading(true);
        try {
            const response = await bookingService.getBookingDetail(id);
            setSelectedBooking(response.data);
            setIsModalOpen(true);
        } catch (error) {
            console.error("Failed to load booking detail", error);
            toast.error("Không thể tải chi tiết đặt phòng");
        } finally {
            setDetailLoading(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedBooking(null);
    };

    const handleCancelBooking = async () => {
        if (!selectedBooking) return;

        const checkInDate = new Date(selectedBooking.checkInDate);
        const today = new Date();
        const daysDiff = differenceInDays(checkInDate, today);

        let message = "";
        if (daysDiff >= 14) {
            message = "Bạn đang hủy phòng trước 14 ngày (hoặc hơn). Bạn sẽ được hoàn tiền 100% theo chính sách. Bạn có chắc chắn muốn hủy?";
        } else {
            message = `Bạn đang hủy phòng chỉ trước ${daysDiff} ngày (dưới 14 ngày). Bạn sẽ KHÔNG được hoàn tiền theo chính sách. Bạn có chắc chắn muốn hủy?`;
        }

        if (window.confirm(message)) {
            try {
                await bookingService.cancelBooking(selectedBooking.id);
                toast.success("Hủy phòng thành công!");
                handleCloseModal();
                fetchBookings(); // Refresh list
            } catch (error) {
                console.error("Failed to cancel booking", error);
                toast.error(error.response?.data?.message || "Hủy phòng thất bại");
            }
        }
    };

    const getStatusBadge = (status) => {
        const styles = {
            'Pending': 'bg-yellow-100 text-yellow-800',
            'Confirmed': 'bg-blue-100 text-blue-800',
            'CheckedIn': 'bg-green-100 text-green-800',
            'CheckedOut': 'bg-gray-100 text-gray-800',
            'Cancelled': 'bg-red-100 text-red-800'
        };
        const statusText = {
             'Pending': 'Đang xử lý',
             'Confirmed': 'Đã xác nhận',
             'CheckedIn': 'Đã nhận phòng',
             'CheckedOut': 'Đã trả phòng',
             'Cancelled': 'Đã hủy'
        };
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status] || 'bg-gray-100'}`}>
                {statusText[status] || status}
            </span>
        );
    };

    return (
        <div className="bg-gray-50 min-h-screen relative">
            <ToastContainer />
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Lịch sử đặt phòng</h2>
                
                {loading ? (
                    <div className="text-center py-10">Đang tải...</div>
                ) : bookings.length === 0 ? (
                    <div className="bg-white p-8 rounded-lg shadow-sm text-center text-gray-500">
                        Bạn chưa có đơn đặt phòng nào.
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Mã
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Khách sạn
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Ngày đến/đi
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Tổng tiền
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Trạng thái
                                        </th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                            Hành động
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {bookings.map((booking) => (
                                        <tr key={booking.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                #{booking.id}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {booking.hotelName || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                <div>{format(new Date(booking.checkInDate), 'dd/MM/yyyy')}</div>
                                                <div className="text-xs text-gray-400">đến {format(new Date(booking.checkOutDate), 'dd/MM/yyyy')}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(booking.totalPrice)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {getStatusBadge(booking.status)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button 
                                                    onClick={() => handleViewDetail(booking.id)}
                                                    className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1 rounded transition-colors"
                                                >
                                                    Chi tiết
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {/* Booking Detail Modal */}
            {isModalOpen && selectedBooking && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Background overlay */}
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" onClick={handleCloseModal}></div>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                                <div className="sm:flex sm:items-start">
                                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                                        <h3 className="text-lg leading-6 font-medium text-gray-900 border-b pb-2" id="modal-title">
                                            Chi tiết đặt phòng #{selectedBooking.id}
                                        </h3>
                                        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Khách sạn</p>
                                                <p className="text-base text-gray-900">{selectedBooking.hotelName}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Trạng thái</p>
                                                <div className="mt-1">{getStatusBadge(selectedBooking.status)}</div>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Ngày đặt</p>
                                                <p className="text-sm text-gray-900">{format(new Date(selectedBooking.bookingDate), 'HH:mm dd/MM/yyyy')}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500">Tổng tiền</p>
                                                <p className="text-base font-bold text-indigo-600">
                                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedBooking.totalPrice)}
                                                </p>
                                            </div>
                                            <div className="col-span-2 bg-gray-50 p-3 rounded">
                                                <div className="flex justify-between items-center mb-2">
                                                    <div>
                                                        <span className="text-sm text-gray-500">Nhận phòng:</span>
                                                        <span className="ml-2 font-medium">{format(new Date(selectedBooking.checkInDate), 'dd/MM/yyyy')}</span>
                                                    </div>
                                                    <div>
                                                        <span className="text-sm text-gray-500">Trả phòng:</span>
                                                        <span className="ml-2 font-medium">{format(new Date(selectedBooking.checkOutDate), 'dd/MM/yyyy')}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="col-span-2">
                                                <h4 className="text-sm font-medium text-gray-900 mb-2">Chi tiết phòng</h4>
                                                <div className="border rounded divide-y">
                                                    {selectedBooking.rooms && selectedBooking.rooms.map((detail, idx) => (
                                                        <div key={idx} className="p-3 flex justify-between items-center">
                                                            <div>
                                                                <p className="font-medium text-sm text-gray-800">{detail.roomTypeName}</p>
                                                                <p className="text-xs text-gray-500">Số lượng: 1</p>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="text-sm font-medium mb-1">
                                                                    {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(detail.price)}
                                                                </div>
                                                                {(selectedBooking.status === 'Pending' || selectedBooking.status === 'Confirmed') && (
                                                                    <button
                                                                        onClick={() => handleCheckUpgrade(detail.id)}
                                                                        className="text-xs text-indigo-600 hover:text-indigo-800 underline"
                                                                    >
                                                                        Nâng cấp
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                {(selectedBooking.status === 'Pending' || selectedBooking.status === 'Confirmed') && (
                                    <button
                                        type="button"
                                        className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                                        onClick={handleCancelBooking}
                                    >
                                        Hủy đặt phòng
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                    onClick={handleCloseModal}
                                >
                                    Đóng
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* Upgrade Modal */}
            {uModalOpen && upgradeOptions && (
                 <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75" onClick={() => setUModalOpen(false)}></div>
                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
                        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-xl sm:w-full">
                            <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                                    Nâng cấp hạng phòng
                                </h3>
                                <p className="text-sm text-gray-500 mb-4">
                                    Hiện tại bạn đang ở hạng phòng: <strong>{upgradeOptions.currentRoomTypeName}</strong> ({new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(upgradeOptions.currentPrice)}/đêm).
                                    <br/>Chọn hạng phòng muốn nâng cấp:
                                </p>
                                <div className="space-y-4 max-h-96 overflow-y-auto">
                                    {upgradeOptions.options.map((opt) => (
                                        <div key={opt.newRoomTypeId} className="border p-4 rounded hover:bg-gray-50 flex justify-between items-center cursor-pointer" onClick={() => handleConfirmUpgrade(opt.newRoomTypeId)}>
                                            <div className="flex items-center space-x-4">
                                                {opt.imageUrl && (
                                                    <img src={opt.imageUrl} alt={opt.newRoomTypeName} className="w-16 h-16 object-cover rounded" />
                                                )}
                                                <div>
                                                    <h4 className="font-bold text-gray-900">{opt.newRoomTypeName}</h4>
                                                    <p className="text-sm text-gray-600 line-clamp-2">{opt.description}</p>
                                                    <p className="text-xs text-indigo-600 mt-1">Giá mới: {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(opt.newPricePerNight)}/đêm</p>
                                                </div>
                                            </div>
                                            <div className="text-right min-w-[120px]">
                                                <div className="text-sm text-gray-500">Phụ phí thêm:</div>
                                                <div className="text-lg font-bold text-red-600">
                                                    +{new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(opt.totalAdditionalCost)}
                                                </div>
                                                <button className="mt-2 bg-indigo-600 text-white text-xs px-3 py-1 rounded hover:bg-indigo-700">
                                                    Chọn
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm"
                                    onClick={() => setUModalOpen(false)}
                                >
                                    Hủy bỏ
                                </button>
                            </div>
                        </div>
                    </div>
                 </div>
            )}
        </div>
    );
}

export default MyBookingsPage;
