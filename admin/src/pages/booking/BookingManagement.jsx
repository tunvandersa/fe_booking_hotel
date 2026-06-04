import React, { useState, useEffect } from 'react';
import { Table, Input, Button, Card, Space, Popconfirm, message, Tag, Select, Typography, Modal } from 'antd';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import bookingService from '../../services/bookingService';

const { Option } = Select;

const BookingManagement = () => {
    const [loading, setLoading] = useState(false);
    const [bookings, setBookings] = useState([]);
    
    // Edit details
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBooking, setEditingBooking] = useState(null);
    const [newStatus, setNewStatus] = useState('');

    useEffect(() => {
        fetchBookings();
    }, []);

    const fetchBookings = async (searchTerm = '') => {
        setLoading(true);
        try {
            const res = await bookingService.getAllBookings(searchTerm);
            setBookings(res.data || res); 
        } catch (error) {
            console.error(error);
            message.error('Lỗi tải danh sách đơn đặt phòng');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (value) => {
        fetchBookings(value);
    };

    const handleDelete = async (id) => {
        try {
            await bookingService.deleteBooking(id);
            message.success('Xóa đơn đặt phòng thành công');
            fetchBookings();
        } catch (error) {
            console.error(error);
            message.error('Lỗi xóa đơn đặt phòng');
        }
    };

    const handleEditStatus = (record) => {
        setEditingBooking(record);
        setNewStatus(record.status);
        setIsModalOpen(true);
    };

    const handleSaveStatus = async () => {
        try {
            await bookingService.updateBookingStatus(editingBooking.id, newStatus);
            message.success('Cập nhật trạng thái thành công');
            setIsModalOpen(false);
            fetchBookings();
        } catch (error) {
            console.error(error);
            message.error('Cập nhật trạng thái thất bại');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Confirmed': return 'green';
            case 'Pending': return 'orange';
            case 'Cancelled': return 'red';
            case 'Completed': return 'blue';
            default: return 'default';
        }
    };

    const columns = [
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 60,
        },
        {
            title: 'Khách hàng',
            key: 'customer',
            render: (text, record) => (
                <div>
                    <div>{record.customerName}</div>
                    <div style={{ fontSize: '12px', color: '#888' }}>{record.customerEmail}</div>
                </div>
            ),
        },
        {
            title: 'Khách sạn',
            dataIndex: 'hotelName',
            key: 'hotelName',
        },
        {
            title: 'Thời gian',
            key: 'dates',
            render: (_, record) => (
                <div style={{ fontSize: '13px' }}>
                    <div>In: {dayjs(record.checkInDate).format('DD/MM/YYYY')}</div>
                    <div>Out: {dayjs(record.checkOutDate).format('DD/MM/YYYY')}</div>
                </div>
            ),
        },
        {
            title: 'Số khách',
            dataIndex: 'numberOfGuests',
            key: 'numberOfGuests',
            align: 'center',
            width: 80,
        },
        {
            title: 'Tổng tiền',
            dataIndex: 'totalPrice',
            key: 'totalPrice',
            render: (value) => 
                new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={getStatusColor(status)}>
                    {status}
                </Tag>
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space size="small">
                    <Button 
                        icon={<EditOutlined />} 
                        onClick={() => handleEditStatus(record)}
                        type="primary"
                        size="small"
                        ghost
                    >
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Xóa đơn đặt phòng"
                        description="Bạn có chắc chắn muốn xóa đơn này không?"
                        onConfirm={() => handleDelete(record.id)}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true }}
                    >
                         <Button icon={<DeleteOutlined />} danger size="small">
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <Card
            title="Quản lý đơn đặt phòng"
            extra={
                <div style={{ display: 'flex', gap: 8 }}>
                    <Input.Search 
                        placeholder="Tìm kiếm theo mã đơn, khách hàng, khách sạn" 
                        onSearch={handleSearch} 
                        style={{ width: 300 }} 
                        allowClear
                    />
                    <Button type="primary" onClick={() => fetchBookings()}>Làm mới</Button>
                </div>
            }
        >
            <Table 
                columns={columns} 
                dataSource={bookings} 
                rowKey="id"
                loading={loading}
                bordered
            />

            <Modal
                title={`Cập nhật trạng thái đơn #${editingBooking?.id}`}
                open={isModalOpen}
                onOk={handleSaveStatus}
                onCancel={() => setIsModalOpen(false)}
            >
                <p>Chọn trạng thái mới cho đơn đặt phòng:</p>
                <Select 
                    style={{ width: '100%' }} 
                    value={newStatus} 
                    onChange={setNewStatus}
                >
                    <Option value="Pending">Pending (Đang chờ)</Option>
                    <Option value="Confirmed">Confirmed (Đã xác nhận)</Option>
                    <Option value="Completed">Completed (Hoàn thành)</Option>
                    <Option value="Cancelled">Cancelled (Đã hủy)</Option>
                </Select>
            </Modal>
        </Card>
    );
};

export default BookingManagement;
