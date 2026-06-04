import React, { useState, useEffect } from "react";
import { Card, Form, Input, Select, InputNumber, Button, message, Space, Spin } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useHotel } from "../../hooks/useHotel";
import roomService from "../../services/roomService";
import roomtypeService from "../../services/roomtypeService";

const RoomCreate = () => {
  const navigate = useNavigate();
  const { selectedHotel } = useHotel();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [roomTypes, setRoomTypes] = useState([]);
  const [floors, setFloors] = useState([]);

  useEffect(() => {
    if (!selectedHotel) {
      message.warning("Vui lòng chọn khách sạn trước");
      navigate(-1);
      return;
    }
    fetchRoomTypes();
    fetchFloors();
  }, [selectedHotel]);

  const fetchRoomTypes = async () => {
    try {
      const response = await roomtypeService.getAllRoomTypes(selectedHotel.id);
      setRoomTypes(response?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách loại phòng:", error);
      message.error("Không thể tải danh sách loại phòng");
    }
  };

  const fetchFloors = async () => {
    try {
      if (!selectedHotel?.id) return;
      const response = await roomService.getAllRooms(selectedHotel.id);
      const roomsData = response?.data || [];
      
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
    } catch (error) {
      console.error("Lỗi khi tải danh sách tầng:", error);
    }
  };

  const handleSubmit = async (values) => {
    try {
      setLoading(true);
      const roomData = {
        ...values,
        hotelId: selectedHotel.id,
      };
      await roomService.createRoom(roomData);
      message.success("Tạo phòng thành công");
      navigate(-1);
    } catch (error) {
      console.error("Lỗi khi tạo phòng:", error);
      message.error("Không thể tạo phòng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title={
        <Space>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
          />
          Thêm Phòng Mới
        </Space>
      }
    >
      <Spin spinning={loading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          style={{ maxWidth: 600 }}
        >
          <Form.Item
            label="Số Phòng"
            name="roomNumber"
            rules={[{ required: true, message: "Vui lòng nhập số phòng" }]}
          >
            <InputNumber
              min={1}
              style={{ width: "100%" }}
              placeholder="VD: 101, 102, 103..."
            />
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
            label="Tầng"
            name="floorId"
            rules={[{ required: true, message: "Vui lòng chọn tầng" }]}
            initialValue={floors.length > 0 ? floors[0].id : undefined}
          >
            <Select placeholder="Chọn tầng">
              {floors.map((floor) => (
                <Select.Option key={floor.id} value={floor.id}>
                  {floor.name || `Tầng ${floor.id}`}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Trạng Thái"
            name="status"
            rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
            initialValue={0}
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
            initialValue={true}
          >
            <Select placeholder="Chọn trạng thái">
              <Select.Option value={true}>Hoạt động</Select.Option>
              <Select.Option value={false}>Không hoạt động</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Tạo Phòng
              </Button>
              <Button onClick={() => navigate(-1)}>Hủy</Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default RoomCreate;
