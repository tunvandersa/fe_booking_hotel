import React, { useState, useEffect } from "react";
import { Table, Card, Alert, Button, Space, Image, Tag, Spin, Empty, message, Modal } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import hotelService from "../../services/hotelService";
import { getThumbnailUrl } from "../../utils/cloudinaryHelper";
import { useNavigate } from "react-router-dom";

const HotelList = () => {
  const navigate = useNavigate();
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });
  const hotelStatus = {
    0: "Nháp",
    1: "Đang cập nhật",
    2: "Sẵn sàng",
    3: "Hoạt động",
    4: "Ngừng hoạt động",
  }

  const statusColors = {
    0: "gray",
    1: "orange",
    2: "blue",
    3: "green",
    4: "red",
  }

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      const response = await hotelService.getAll();
      setHotels(response?.data || []);
      console.log("Fetched hotels:", response?.data || []);
    } catch (error) {
      console.error("Lỗi khi tải danh sách khách sạn:", error);
      message.error("Không thể tải danh sách khách sạn");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (id, hotelName) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa khách sạn "${hotelName}"? Hành động này không thể được hoàn tác.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true, loading: deleting },
      onOk: async () => {
        try {
          setDeleting(true);
          const response = await hotelService.deleteHotel(id);
          if (response?.message || response?.data) {
            message.success("Xóa khách sạn thành công");
            fetchHotels();
          } else {
            message.error(response?.error || "Không thể xóa khách sạn");
          }
        } catch (error) {
          console.error("Lỗi khi xóa khách sạn:", error);
          const errorMsg = error?.response?.data?.message || "Không thể xóa khách sạn";
          message.error(errorMsg);
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  const handleEdit = (id) => {
    navigate(`/hotels/${id}/edit`);
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "id",
      key: "id",
      width: 80,
    },
    {
      title: "Tên Khách Sạn",
      dataIndex: "name",
      key: "name",
      width: 200,
    },
    {
        title: "Mô Tả",
        dataIndex: "description",
        key: "description",
        ellipsis: true,
        width: 300,
    },
    {
      title: "Địa Chỉ",
      dataIndex: "address",
      key: "address",
      ellipsis: true,
      width: 250,
    },
    {
        title: "Thời gian check-in",
        dataIndex: "checkInTime",
        key: "checkInTime",
        width : 150,
    },
    {
        title: "Thời gian check-out",
        dataIndex: "checkOutTime",
        key: "checkOutTime",
        width : 150,
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
      width: 180,
    },
    {
      title: "Số Điện Thoại",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 130,
    },
    {
      title: "Hình Ảnh",
      dataIndex: "imageUrls",
      key: "imageUrls",
      width: 150,
      render: (imageUrls) => {
        if (Array.isArray(imageUrls) && imageUrls.length > 0) {
        
          return (
            <Image.PreviewGroup>
              {imageUrls.map((img, index) => {
                const imgUrl = getThumbnailUrl(img, 300, 200);
                return (
                  <Image
                    key={img || `img-${index}`}
                    src={imgUrl}
                    alt={`hotel-${index}`}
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
      dataIndex: "status",
      key: "status",
      width: 150,
      render: (status) => (
        <Tag color={statusColors[status]}>
          {hotelStatus[status]}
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
        title: "Ngày Cập Nhật",
        dataIndex: "updatedAt",
        key: "updatedAt",
        width: 150,
        render: (date) => new Date(date).toLocaleDateString("vi-VN"),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 150,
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
            loading={deleting}
            onClick={() => handleDelete(record.id, record.name)}
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Danh Sách Khách Sạn"
      extra={
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/hotels/create")}
        >
          Thêm Khách Sạn
        </Button>
      }
    >
      <Spin spinning={loading} tip="Đang tải danh sách...">
        {hotels.length === 0 && !loading ? (
          <Empty
            description="Không có khách sạn nào"
            style={{ marginTop: "50px" }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={hotels}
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

export default HotelList;
