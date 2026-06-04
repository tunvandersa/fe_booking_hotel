import React, { useState, useEffect } from 'react';
import { Table, DatePicker, Button, Card, Tabs, message, Space, Typography, Badge, Modal, Form, InputNumber } from 'antd';
import dayjs from 'dayjs';
import { useHotel } from '../../hooks/useHotel';
import inventoryService from '../../services/inventoryService';
import roomtypeService from '../../services/roomtypeService';

const { RangePicker } = DatePicker;
const { Title } = Typography;

const ViewInventory = ({ hotelId }) => {
    const [loading, setLoading] = useState(false);
    const [tableData, setTableData] = useState({ rows: [], columns: [] });
    const [roomTypes, setRoomTypes] = useState([]);
    const [dateRange, setDateRange] = useState([dayjs(), dayjs().add(13, 'day')]);
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [form] = Form.useForm();

    useEffect(() => {
        if (!hotelId) return;
        fetchRoomTypes();
    }, [hotelId]);

    useEffect(() => {
       if (hotelId && roomTypes.length > 0) {
           fetchData();
       }
    }, [hotelId, roomTypes]); // Re-fetch when hotel or roomtypes loaded, or manually triggered

    const fetchRoomTypes = async () => {
        try {
            const res = await roomtypeService.getAllRoomTypes(hotelId);
            setRoomTypes(res.data || []);
        } catch (error) {
            console.error('Failed to fetch room types:', error);
        }
    };

    const fetchData = async () => {
        if (!hotelId || !dateRange) return;
        setLoading(true);
        try {
            const startDate = dateRange[0].format('YYYY-MM-DD');
            const endDate = dateRange[1].format('YYYY-MM-DD'); 
            
            const res = await inventoryService.getInventory(hotelId, startDate, endDate);
            
            const processed = processData(res || [], roomTypes, dateRange);
            setTableData(processed);
        } catch (error) {
            console.error(error);
            message.error('Lỗi tải dữ liệu kho phòng');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (record) => {
        setEditingItem(record);
        form.setFieldsValue({
            totalRooms: record.totalRooms,
            availableRooms: record.availableRooms
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            await inventoryService.updateInventory(editingItem.id, values);
            message.success('Cập nhật thành công');
            setIsModalOpen(false);
            fetchData(); 
        } catch (error) {
            console.error(error);
            message.error('Cập nhật thất bại');
        }
    };

    const processData = (inventoryList, rTypes, dates) => {
        const start = dates[0];
        const end = dates[1];
        const days = [];
        let curr = start.clone();
        
        while (curr.isBefore(end) || curr.isSame(end, 'day')) {
            days.push(curr.format('YYYY-MM-DD'));
            curr = curr.add(1, 'day');
        }

        const columns = [
            {
                title: 'Loại phòng',
                dataIndex: 'roomTypeName',
                key: 'roomTypeName',
                fixed: 'left',
                width: 150,
            },
            ...days.map(day => ({
                title: dayjs(day).format('DD/MM'),
                dataIndex: day,
                key: day,
                align: 'center',
                width: 80,
                render: (text) => {
                    if (!text) return <span style={{ color: '#ccc' }}>-</span>;
                    // text is the inventory object { availableRooms, totalRooms, ... }
                    const { availableRooms, totalRooms } = text;
                    let color = 'green';
                    if (availableRooms === 0) color = 'red';
                    else if (availableRooms < 3) color = 'orange';

                    return (
                        <div 
                            style={{ display: 'flex', flexDirection: 'column', fontSize: '12px', cursor: 'pointer' }}
                            onClick={() => handleEdit(text)}
                            title="Nhấp để chỉnh sửa"
                        >
                            <span style={{ color: color, fontWeight: 'bold' }}>{availableRooms}</span>
                            <span style={{ color: '#888' }}>/ {totalRooms}</span>
                        </div>
                    );
                }
            }))
        ];

        const rows = rTypes.map(rt => {
            const row = {
                key: rt.id,
                roomTypeName: rt.roomTypeCategoryName || rt.name || `Loại ${rt.id}`,
            };
            days.forEach(day => {
                const inv = inventoryList.find(i => i.roomTypeId === rt.id && i.date === day);
                row[day] = inv || null;
            });
            return row;
        });

        return { rows, columns };
    };

    const handleSearch = () => {
        fetchData();
    };

    return (
        <Space direction="vertical" style={{ width: '100%' }}>
            <Space>
                <RangePicker 
                    value={dateRange} 
                    onChange={setDateRange} 
                    format="DD/MM/YYYY"
                    allowClear={false}
                />
                <Button type="primary" onClick={handleSearch} loading={loading}>
                    Xem dữ liệu
                </Button>
            </Space>
            <Table 
                columns={tableData.columns} 
                dataSource={tableData.rows} 
                loading={loading}
                scroll={{ x: 'max-content' }}
                pagination={false}
                bordered
                size="small"
            />
            
            <Modal
                title={`Cập nhật kho phòng - ${editingItem ? dayjs(editingItem.date).format('DD/MM/YYYY') : ''}`}
                open={isModalOpen}
                onOk={handleSave}
                onCancel={() => setIsModalOpen(false)}
            >
                <Form form={form} layout="vertical">
                    <Form.Item 
                        name="totalRooms" 
                        label="Tổng số phòng" 
                        rules={[{ required: true, message: 'Vui lòng nhập số phòng' }]}
                    >
                        <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                    <Form.Item 
                        name="availableRooms" 
                        label="Số phòng trống" 
                        rules={[{ required: true, message: 'Vui lòng nhập số phòng trống' }]}
                    >
                         <InputNumber min={0} style={{ width: '100%' }} />
                    </Form.Item>
                </Form>
            </Modal>
        </Space>
    );
};

const CreateInventory = ({ hotelId }) => {
    const [loading, setLoading] = useState(false);
    const [dateRange, setDateRange] = useState(null);

    const handleCreate = async () => {
        if (!hotelId) {
            message.warning('Vui lòng chọn khách sạn trước');
            return;
        }
        if (!dateRange) {
            message.warning('Vui lòng chọn khoảng thời gian');
            return;
        }
        
        setLoading(true);
        try {
            const startDate = dateRange[0].format('YYYY-MM-DD');
            const endDate = dateRange[1].format('YYYY-MM-DD');
            await inventoryService.createInventory(hotelId, startDate, endDate);
            message.success('Khởi tạo kho phòng thành công!');
        } catch (error) {
            console.error(error);
            message.error('Lỗi khi khởi tạo kho phòng');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card title="Khởi tạo kho phòng cho khách sạn" style={{ maxWidth: 600 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
                <p>Chọn khoảng thời gian để tạo dữ liệu kho phòng ban đầu. Nếu dữ liệu đã tồn tại, nó sẽ không bị ghi đè.</p>
                <RangePicker 
                    style={{ width: '100%' }}
                    onChange={setDateRange}
                    format="DD/MM/YYYY"
                />
                <Button type="primary" onClick={handleCreate} loading={loading} block>
                    Khởi tạo
                </Button>
            </Space>
        </Card>
    );
};

const InventoryManagement = () => {
    const { selectedHotel } = useHotel();

    if (!selectedHotel?.id) {
        return (
            <Card>
                <Title level={4}>Vui lòng chọn khách sạn để quản lý kho phòng</Title>
            </Card>
        );
    }

    const items = [
        {
            key: 'view',
            label: 'Xem kho phòng',
            children: <ViewInventory hotelId={selectedHotel.id} />,
        },
        {
            key: 'create',
            label: 'Khởi tạo kho',
            children: <CreateInventory hotelId={selectedHotel.id} />,
        },
    ];

    return (
        <div style={{ padding: '20px' }}>
            <Title level={3}>Quản lý kho phòng</Title>
            <Tabs defaultActiveKey="view" items={items} />
        </div>
    );
};

export default InventoryManagement;
