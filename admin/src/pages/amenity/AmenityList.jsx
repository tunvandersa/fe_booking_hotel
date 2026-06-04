import React, { useState, useEffect } from "react";
import { Table, Card, Button, Space, Tag, Spin, Empty, message, Modal, Image } from "antd";
import { EditOutlined, DeleteOutlined, PlusOutlined } from "@ant-design/icons";
import amenityService from "../../services/amenityService";
import { useNavigate } from "react-router-dom";
import { getThumbnailUrl } from "../../utils/cloudinaryHelper";
const AmenityList = () => {
  const navigate = useNavigate();
  const [amenityCategories, setAmenityCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
  });

  useEffect(() => {
    fetchAmenities();
  }, []);

  const fetchAmenities = async () => {
    try {
      setLoading(true);
      const response = await amenityService.getAmenityCategories();
      setAmenityCategories(response?.data || []);
      console.log("data:", response?.data || []);
      console.log("Fetched amenity categories:", response?.data || []);
      console.log("flattenedData:", flattenedData);
    } catch (error) {
      console.error("Lỗi khi tải danh sách tiện ích:", error);
      message.error("Không thể tải danh sách tiện ích");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAmenity = (categoryId, amenityId, amenityName) => {
    Modal.confirm({
      title: "Xác nhận xóa",
      content: `Bạn có chắc chắn muốn xóa tiện ích "${amenityName}"? Hành động này không thể được hoàn tác.`,
      okText: "Xóa",
      cancelText: "Hủy",
      okButtonProps: { danger: true, loading: deleting },
      onOk: async () => {
        try {
          setDeleting(true);
          const response = await amenityService.deleteAmenity(amenityId);
          if (response?.data) {
            message.success("Xóa tiện ích thành công");
            fetchAmenities();
          } else {
            message.error("Không thể xóa tiện ích");
          }
        } catch (error) {
          console.error("Lỗi khi xóa tiện ích:", error);
          message.error("Không thể xóa tiện ích");
        } finally {
          setDeleting(false);
        }
      },
    });
  };

  const handleEditAmenity = (categoryId, amenityId) => {
    navigate(`/amenities/${amenityId}/edit`);
  };

  const handleCreateAmenity = (categoryId) => {
    navigate(`/amenities/${categoryId}/create`);
  };

  const flattenedData = [];
  amenityCategories.forEach((category) => {
    if (category.amenities && category.amenities.length > 0) {
      category.amenities.forEach((amenity) => {
        flattenedData.push({
          key: `${category.id}-${amenity.id}`,
          categoryId: category.id,
          categoryName: category.name,
          amenityId: amenity.id,
          amenityName: amenity.name,
          imageUrl: amenity.iconUrl,
          isActive: amenity.isActive,
        });
      });
    }
  });

  const columns = [
    {
      title: "Danh Mục",
      dataIndex: "categoryName",
      key: "categoryName",
      width: 200,
    },
    {
      title: "Tên Tiện Ích",
      dataIndex: "amenityName",
      key: "amenityName",
      width: 250,
    },
    {
      title: "Icon",
      dataIndex: "imageUrl",
      key: "imageUrl",
      width: 100,
      render: (imageUrl) => {
        if (imageUrl) {
          return (
            <Image
              src={getThumbnailUrl(imageUrl, 300, 200)}
              alt="amenity-icon"
              style={{ objectFit: "contain" }}
              preview={{
                mask: "Xem ảnh",
              }}
            />
          );
        }
        return <span style={{ color: "#999" }}>Chưa có ảnh</span>;
      },
    },
    {
      title: "Trạng Thái",
      dataIndex: "isActive",
      key: "isActive",
      width: 120,
      render: (isActive) => (
        <Tag color={isActive ? "green" : "red"}>
          {isActive ? "Hoạt động" : "Không hoạt động"}
        </Tag>
      ),
    },
    {
      title: "Hành Động",
      key: "action",
      width: 200,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEditAmenity(record.categoryId, record.amenityId)}
          >
            Sửa
          </Button>
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={deleting}
            onClick={() =>
              handleDeleteAmenity(record.categoryId, record.amenityId, record.amenityName)
            }
          >
            Xóa
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title="Danh Sách Tiện Ích"
      extra={
        <Space>
          <Button
            type="default"
            icon={<PlusOutlined />}
            onClick={() => navigate("/amenities/category/create")}
          >
            Thêm Danh Mục
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/amenities/create")}
          >
            Thêm Tiện Ích
          </Button>
        </Space>
      }
    >
      <Spin spinning={loading} tip="Đang tải danh sách...">
        {flattenedData.length === 0 && !loading ? (
          <Empty
            description="Không có tiện ích nào"
            style={{ marginTop: "50px" }}
          />
        ) : (
          <Table
            columns={columns}
            dataSource={flattenedData}
            rowKey="key"
            pagination={pagination}
            onChange={(newPagination) => setPagination(newPagination)}
            scroll={{ x: 1200 }}
            loading={loading}
          />
        )}
      </Spin>
    </Card>
  );
};

export default AmenityList;
