import React, { useState, useEffect } from "react";
import { Table, Card, Button, Space, Spin, Empty, message, Modal, Select, Tag } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import floorService from "../../services/floorService";
import hotelService from "../../services/hotelService";
import { useNavigate } from "react-router-dom";

const FloorList = () => {
  const navigate = useNavigate();
  const [floors, setFloors] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [selectedHotelId, setSelectedHotelId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hotelsLoading, setHotelsLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    fetchHotels();
  }, []);

  useEffect(() => {
    if (selectedHotelId) {
      fetchFloorsByHotel(selectedHotelId);
    } else {
      fetchAllFloors();
    }
  }, [selectedHotelId]);

  const fetchHotels = async () => {
    try {
      setHotelsLoading(true);
      const response = await hotelService.getHotels();
      if (response?.data) {
        const hotelOptions = response.data.map((hotel) => ({
          value: hotel.id,
          label: hotel.name,
        }));
        setHotels(hotelOptions);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh sách khách sạn:", error);
      message.error("Không thể tải danh sách khách sạn");
    } finally {
      setHotelsLoading(false);
    }
  };

  const fetchAllFloors = async () => {
    try {
      setLoading(true);
      const response = await floorService.getAllFloors();
      setFloors(response?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách tầng:", error);
      message.error("Không thể tải danh sách tầng");
    } finally {
      setLoading(false);
    }
  };

  const fetchFloorsByHotel = async (hotelId) => {
    try {
      setLoading(true);
      const response = await floorService.getFloorsByHotelId(hotelId);
      setFloors(response?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách tầng:", error);
      message.error("Không thể tải danh sách tầng");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFloor = (floorId, floorNumber) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa tầng ${floorNumber}? Hành động này không thể được hoàn tác.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true, loading: deleting },
      onOk: async () => {
        try {
          setDeleting(true);
          const response = await floorService.deleteFloor(floorId);
          if (response?.success !== false) {
            message.success("Xóa tầng thành công");
            if (selectedHotelId) {
              fetchFloorsByHotel(selectedHotelId);
            } else {
              fetchAllFloors();
            }
          } else {
            message.error(response?.message || "Không thể xóa tầng");
          }
        } catch (error) {
          console.error("Lỗi khi xóa tầng:", error);
          message.error(error.response?.data?.message || "Không thể xóa tầng");
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  const handleEditFloor = (floorId) => {
    navigate(`/floors/${floorId}/edit`);
  };

  const getHotelName = (hotelId) => {
    const hotel = hotels.find(h => h.value === hotelId);
    return hotel?.label || `Khách sạn #${hotelId}`;
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "Khách sạn",
      dataIndex: "hotelId",
      key: "hotelId",
      width: 250,
      render: (hotelId) => getHotelName(hotelId),
    },
    {
      title: "Số tầng",
      dataIndex: "floorNumber",
      key: "floorNumber",
      width: 120,
      render: (floorNumber) => (
        <Tag color="blue">Tầng {floorNumber}</Tag>
      ),
    },
    {
      title: "Số phòng",
      dataIndex: "roomCount",
      key: "roomCount",
      width: 120,
      render: (roomCount) => (
        <Tag color={roomCount > 0 ? "green" : "default"}>
          {roomCount} phòng
        </Tag>
      ),
    },
    {
      title: "Hành động",
      key: "action",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditFloor(record.id)}
          >
            Sửa
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={deleting}
            onClick={() => handleDeleteFloor(record.id, record.floorNumber)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Danh sách tầng"
      extra={
        <Space>
          <Select
            placeholder="Lọc theo khách sạn"
            options={[{ value: null, label: "Tất cả khách sạn" }, ...hotels]}
            loading={hotelsLoading}
            style={{ width: 200 }}
            onChange={(value) => setSelectedHotelId(value)}
            allowClear
            showSearch
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/floors/create")}
          >
            Thêm tầng
          </Button>
        </Space>
      }
    >
      <Spin spinning={loading} tip="Đang tải danh sách...">
        {floors.length === 0 && !loading ? (
          <Empty
            description="Không có tầng nào"
            style={{ marginTop: "50px" }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={floors}
            rowKey="id"
            pagination={pagination}
            onChange={(newPagination) => setPagination(newPagination)}
            scroll={{ x: 800 }}
            loading={loading}
          />
        )}
      </Spin>
    </Card>
  );
};

export default FloorList;
