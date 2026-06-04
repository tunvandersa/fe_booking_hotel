import React, { useState, useEffect } from "react";
import { Table, Card, Alert, Button, Space, Image, Tag, Spin, Empty, message, Modal } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import { useHotel } from "../../hooks/useHotel";
import roomtypeService from "../../services/roomtypeService";
import { getThumbnailUrl } from "../../utils/cloudinaryHelper";
import { useNavigate } from "react-router-dom";

const RoomTypeList = () => {
  const { selectedHotel } = useHotel();
  const navigate = useNavigate();
  const [roomTypes, setRoomTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  if (!selectedHotel) {
    return (
      <Card>
        <Alert
          message="Chưa chọn khách sạn"
          description="Vui lòng chọn khách sạn từ header trước khi xem danh sách loại phòng"
          type="warning"
          showIcon
        />
      </Card>
    );
  }

  useEffect(() => {
    fetchRoomTypes();
  }, [selectedHotel?.id]);

  const fetchRoomTypes = async () => {
    if (!selectedHotel?.id) return;

    try {
      setLoading(true);
      const response = await roomtypeService.getAllRoomTypes(selectedHotel.id);
      setRoomTypes(response?.data || []);
      console.log("Fetched room types:", response?.data || []);
      console.log("Selected hotel ID:", selectedHotel.id);
    } catch (error) {
      console.error("Lỗi khi tải danh sách loại phòng:", error);
      message.error("Không thể tải danh sách loại phòng");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: "Bạn có chắc chắn muốn xóa loại phòng này? Hành động này không thể hoàn tác.",
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true },
      onOk: async () => {
        try {
          await roomtypeService.deleteRoomType(id);
          message.success("Xóa loại phòng thành công");
          fetchRoomTypes();
        } catch (error) {
          console.error("Lỗi khi xóa loại phòng:", error);
          message.error(error.response?.data?.error || "Không thể xóa loại phòng");
        }
      },
    });
  };

  const handleEdit = (id) => {
    navigate(`/room-types/edit/${id}`);
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "Danh Mục",
      dataIndex: "roomTypeCategoryName",
      key: "roomTypeCategoryName",
      width: 150,
    },
    {
      title: "Mô Tả",
      dataIndex: "description",
      key: "description",
      ellipsis: true,
      width: 250,
    },
    {
      title: "Giá/Đêm",
      dataIndex: "pricePerNight",
      key: "pricePerNight",
      width: 120,
      render: (price) => `${price?.toLocaleString('vi-VN')} VNĐ`,
    },
    {
      title: "Max Người Lớn",
      dataIndex: "maxAdults",
      key: "maxAdults",
      width: 120,
      align: "center",
    },
    {
      title: "Max Trẻ Em",
      dataIndex: "maxChildren",
      key: "maxChildren",
      width: 120,
      align: "center",
    },
    {
      title: "Phí Người Lớn",
      dataIndex: "extraAdultPrice",
      key: "extraAdultPrice",
      width: 120,
      render: (fee) => `${fee?.toLocaleString('vi-VN')} VNĐ`,
    },
    {
      title: "Phí Trẻ Em",
      dataIndex: "extraChildPrice",
      key: "extraChildPrice",
      width: 120,
      render: (fee) => `${fee?.toLocaleString('vi-VN')} VNĐ`,
    },
    {
      title: "Hình Ảnh",
      dataIndex: "imageUrls",
      key: "imageUrls",
      width: 150,
      render: (images) => {
        if (Array.isArray(images) && images.length > 0) {
          return (
            <Image.PreviewGroup>
              {images.map((img, index) => {
                const imgUrl = getThumbnailUrl(img.imageUrl, 300, 200);
                return (
                  <Image
                    key={img.imageUrl || index}
                    src={imgUrl}
                    alt={`room-${index}`}
                    style={{ display: index === 0 ? 'block' : 'none' }}
                  />
                );
              })}
            </Image.PreviewGroup>
          );
        }

        return <span style={{ color: "#999" }}>Không có ảnh</span>;
      },
    },
    {
      title: "Trạng Thái",
      dataIndex: "isActive",
      key: "isActive",
      width: 150,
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
            onClick={() => handleEdit(record.id)}
          >
            Sửa
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Danh Sách Loại Phòng"
      extra={
        <Space>
          <Button
            type="default"
            icon={<PlusOutlined />}
            onClick={() => navigate("/room-types/category/create")}
          >
            Thêm Danh Mục
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/room-types/create")}
          >
            Thêm Loại Phòng
          </Button>
        </Space>
      }
    >
      <Spin spinning={loading} tip="Đang tải danh sách...">
        {roomTypes.length === 0 && !loading ? (
          <Empty
            description="Không có loại phòng nào"
            style={{ marginTop: "50px" }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={roomTypes}
            rowKey="id"
            pagination={pagination}
            onChange={(newPagination) => setPagination(newPagination)}
            scroll={{ x: 1500 }}
            loading={loading}
          />
        )}
      </Spin>
    </Card>
  );
};

export default RoomTypeList;
