import React, { useState, useEffect, useMemo } from "react";
import { Table, Card, Alert, Button, Space, Tag, Spin, Empty, message, Modal, Form, Input, Select, InputNumber } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useHotel } from "../../hooks/useHotel";
import roomService from "../../services/roomService";
import roomtypeService from "../../services/roomtypeService";

const RoomList = () => {
  const navigate = useNavigate();
  const { selectedHotel } = useHotel();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [roomTypes, setRoomTypes] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form] = Form.useForm();
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [bulkRoomTypeId, setBulkRoomTypeId] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  const roomStatusMap = {
    0: "Trống",
    1: "Đang ở",
    2: "Bảo trì",
    3: "Vệ sinh",
  };

  const roomStatusColorMap = {
    0: "green",
    1: "blue",
    2: "orange",
    3: "cyan",
  };

  if (!selectedHotel) {
    return (
      <Card>
        <Alert
          message="Chưa chọn khách sạn"
          description="Vui lòng chọn khách sạn từ header trước khi xem danh sách phòng"
          type="warning"
          showIcon
        />
      </Card>
    );
  }

  useEffect(() => {
    fetchRooms();
    fetchRoomTypes();
    setSelectedFloor(null);
  }, [selectedHotel?.id]);

  const fetchRooms = async () => {
    if (!selectedHotel?.id) return;

    try {
      setLoading(true);
      const response = await roomService.getAllRooms(selectedHotel.id);
      const roomsData = response?.data || [];
      setRooms(roomsData);
      console.log("Rooms data:", roomsData);

      const uniqueFloors = [];
      const floorMap = new Map();
      roomsData.forEach((room) => {
        if (room.floorId && !floorMap.has(room.floorId)) {
          floorMap.set(room.floorId, {
            id: room.floorId,
            name: room.floorName,
          });
          uniqueFloors.push({ id: room.floorId, name: room.floorName });
        }
      });
      setFloors(uniqueFloors.sort((a, b) => a.id - b.id));

      console.log("Fetched rooms:", roomsData);
      console.log("Selected hotel ID:", selectedHotel.id);
    } catch (error) {
      console.error("Lỗi khi tải danh sách phòng:", error);
      message.error("Không thể tải danh sách phòng");
    } finally {
      setLoading(false);
    }
  };

  const fetchRoomTypes = async () => {
    try {
      const response = await roomtypeService.getAllRoomTypes(selectedHotel.id);
      setRoomTypes(response?.data || []);
      console.log("Fetched room types:", response?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách loại phòng:", error);
    }
  };

  const handleAddRoom = () => {
    navigate("/rooms/create");
  };

  const handleEditRoom = (room) => {
    setIsEditing(true);
    setEditingRoom(room);
    form.setFieldsValue({
      roomNumber: room.roomNumber,
      name: room.name,
      roomTypeId: room.roomTypeId,
      status: room.status,
      isActive: room.isActive,
    });
    setIsModalVisible(true);
  };

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields();

      if (isEditing && editingRoom) {
        // Update
        await roomService.updateRoom(editingRoom.id, values);
        message.success("Cập nhật phòng thành công");
      }

      setIsModalVisible(false);
      form.resetFields();
      fetchRooms();
    } catch (error) {
      console.error("Lỗi:", error);
      message.error("Cập nhật không thành công");
    }
  };

  const handleDeleteRoom = (id) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: "Bạn có chắc chắn muốn xóa phòng này?",
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await roomService.deleteRoom(id);
          message.success("Xóa phòng thành công");
          fetchRooms();
        } catch (error) {
          console.error("Lỗi khi xóa phòng:", error);
          message.error("Không thể xóa phòng");
        }
      },
    });
  };

  const handleBulkAssignRoomType = () => {
    if (selectedRowKeys.length === 0) {
      message.warning("Vui lòng chọn ít nhất một phòng");
      return;
    }

    if (!bulkRoomTypeId) {
      message.warning("Vui lòng chọn loại phòng");
      return;
    }

    Modal.confirm({
      title: "Xác nhận gán loại phòng",
      content: `Bạn có chắc chắn muốn gán loại phòng cho ${selectedRowKeys.length} phòng đã chọn?`,
      okText: "Gán",
      cancelText: "Hủy",
      onOk: async () => {
        try {
          setBulkLoading(true);
          const selectedRoomIds = selectedRowKeys;
          
          // Gán loại phòng cho tất cả phòng đã chọn
          const promises = selectedRoomIds.map((roomId) => {
            const room = rooms.find((r) => r.id === roomId);
            return roomService.updateRoom(roomId, {
              ...room,
              roomTypeId: bulkRoomTypeId,
            });
          });

          await Promise.all(promises);
          message.success(`Gán loại phòng thành công cho ${selectedRowKeys.length} phòng`);
          setSelectedRowKeys([]);
          setBulkRoomTypeId(null);
          fetchRooms();
        } catch (error) {
          console.error("Lỗi khi gán loại phòng:", error);
          message.error("Không thể gán loại phòng");
        } finally {
          setBulkLoading(false);
        }
      },
    });
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 60,
    },
    {
      title: "Số Phòng",
      dataIndex: "roomNumber",
      key: "roomNumber",
      width: 100,
      render: (number) => <strong>{number}</strong>,
    },
    {
      title: "Tên Phòng",
      dataIndex: "name",
      key: "name",
      width: 150,
    },
    {
      title: "Loại Phòng",
      dataIndex: "roomTypeName",
      key: "roomTypeName",
      width: 150,
    },
    {
      title: "Tầng",
      dataIndex: "floorName",
      key: "floorName",
      width: 100,
      align: "center",
    },
    {
      title: "Trạng Thái",
      dataIndex: "status",
      key: "status",
      width: 120,
      render: (status) => (
        <Tag color={roomStatusColorMap[status]}>
          {roomStatusMap[status]}
        </Tag>
      ),
    },
    {
      title: "Hoạt Động",
      dataIndex: "isActive",
      key: "isActive",
      width: 100,
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Hoạt động" : "Không hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Ngày Tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 150,
      render: (date) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 120,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditRoom(record)}
          >
            Sửa
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDeleteRoom(record.id)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys,
  };

  // Filter rooms based on selected floor
  const filteredRooms = useMemo(() => {
   return selectedFloor
    ? rooms.filter((room) => room.floorId === selectedFloor)
    : rooms;
}, [rooms, selectedFloor]);

return (
  <Card
    title="Danh Sách Phòng"
    extra={
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={handleAddRoom}
      >
        Thêm Phòng
      </Button>
    }
  >
    <Spin spinning={loading} tip="Đang tải danh sách...">
      <div style={{ marginBottom: 16 }}>
        <Space>
          <span>Filter theo tầng:</span>
          <Select
            placeholder="Chọn tầng"
            style={{ width: 200 }}
            value={selectedFloor}
            onChange={setSelectedFloor}
            allowClear
            options={floors.map((floor) => ({
              label: floor.name || `Tầng ${floor.id}`,
              value: floor.id,
            }))}
          />
          {selectedFloor && (
            <span style={{ color: '#666' }}>
              Hiển thị {filteredRooms.length} phòng
            </span>
          )}
        </Space>
      </div>

      {selectedRowKeys.length > 0 && (
        <Card
          style={{ marginBottom: 16, backgroundColor: "#f5f7fa" }}
          size="small"
        >
          <Space style={{ width: "100%", justifyContent: "space-between" }}>
            <div>
              <span style={{ marginRight: 16 }}>
                Đã chọn <strong>{selectedRowKeys.length}</strong> phòng
              </span>
              <Select
                placeholder="Chọn loại phòng"
                style={{ width: 250 }}
                value={bulkRoomTypeId}
                onChange={setBulkRoomTypeId}
                allowClear
              >
                {roomTypes.map((type) => (
                  <Select.Option key={type.id} value={type.id}>
                    {type.roomTypeCategoryName}
                  </Select.Option>
                ))}
              </Select>
            </div>
            <Space>
              <Button
                type="primary"
                loading={bulkLoading}
                onClick={handleBulkAssignRoomType}
              >
                Gán Loại Phòng
              </Button>
              <Button onClick={() => setSelectedRowKeys([])}>Bỏ chọn</Button>
            </Space>
          </Space>
        </Card>
      )}

      {rooms.length === 0 && !loading ? (
        <Empty
          description="Không có phòng nào"
          style={{ marginTop: "50px" }}
        />
      ) : filteredRooms.length === 0 ? (
        <Empty
          description="Không có phòng nào trên tầng này"
          style={{ marginTop: "50px" }}
        />
      ) : (
        <Table
          columns={columns}
          dataSource={filteredRooms}
          rowKey="id"
          rowSelection={rowSelection}
          pagination={{ pageSize: 10 }}
          scroll={{ x: 1500 }}
          loading={loading}
        />
      )}
    </Spin>

    <Modal
      title="Cập nhật phòng"
      visible={isModalVisible}
      onOk={handleModalOk}
      onCancel={() => {
        setIsModalVisible(false);
        form.resetFields();
      }}
      width={600}
    >
      <Form form={form} layout="vertical">
        <Form.Item
          label="Số Phòng"
          name="roomNumber"
          rules={[{ required: true, message: "Vui lòng nhập số phòng" }]}
        >
          <InputNumber min={1} style={{ width: "100%" }} />
        </Form.Item>

        <Form.Item
          label="Tên Phòng"
          name="name"
          rules={[{ required: true, message: "Vui lòng nhập tên phòng" }]}
        >
          <Input placeholder="VD: Phòng 101, Phòng Cao Cấp..." />
        </Form.Item>

        <Form.Item
          label="Loại Phòng"
          name="roomTypeId"
          rules={[{ required: true, message: "Vui lòng chọn loại phòng" }]}
        >
          <Select placeholder="Chọn loại phòng">
            {roomTypes.map((type) => (
              <Select.Option key={type.id} value={type.id}>
                  {type.roomTypeCategoryName}
              </Select.Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          label="Trạng Thái"
          name="status"
          rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
        >
          <Select placeholder="Chọn trạng thái">
            <Select.Option value={0}>Trống</Select.Option>
            <Select.Option value={1}>Đang ở</Select.Option>
            <Select.Option value={2}>Bảo trì</Select.Option>
            <Select.Option value={3}>Vệ sinh</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="Hoạt Động"
          name="isActive"
          rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
        >
          <Select placeholder="Chọn trạng thái">
            <Select.Option value={true}>Hoạt động</Select.Option>
            <Select.Option value={false}>Không hoạt động</Select.Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  </Card>
);
};

export default RoomList;
