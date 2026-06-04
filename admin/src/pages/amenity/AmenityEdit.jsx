import React, { useState, useEffect } from "react";
import { Form, Input, Button, Card, Upload, message, Alert, Typography, Space, Spin, Select } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useParams, useNavigate } from "react-router-dom";
import amenityService from "../../services/amenityService";
import { validateImage, formatFileSize } from "../../utils/imageValidator";

const { Text } = Typography;

export const AmenityEdit = () => {
  const { categoryId, amenityId } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadErrors, setUploadErrors] = useState([]);
  const [amenityCategories, setAmenityCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [existingImage, setExistingImage] = useState(null);

  useEffect(() => {
    fetchData();
  }, [amenityId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch amenity categories
      const categoriesResponse = await amenityService.getAmenityCategories();
      if (categoriesResponse?.data) {
        const categories = categoriesResponse.data.map((category) => ({
          value: category.id,
          label: category.name,
        }));
        setAmenityCategories(categories);
      }

      const amenityResponse = await amenityService.getAmenityById(amenityId);
      if (amenityResponse?.data) {
        const data = amenityResponse.data;
        form.setFieldsValue({
          amenityCategoryId: data.amenityCategoryId || categoryId,
          name: data.name,
        });
        
        if (data.imageUrl) {
          setExistingImage(data.imageUrl);
        }
      } else {
        message.error("Không thể tải thông tin tiện ích");
        navigate("/amenities");
      }
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      message.error("Không thể tải thông tin tiện ích");
      navigate("/amenities");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadChange = ({ file }) => {
    if (file.status === "done" || file.status === "uploading") {
      setUploadedFile(file);
    }
  };

  const handleBeforeUpload = (file) => {
    const validation = validateImage(file);
    if (validation.isValid) {
      setUploadErrors([]);
      message.success(`Chọn ảnh thành công: ${file.name}`);
      setUploadedFile(file);
      return false;
    } else {
      setUploadErrors(validation.errors);
      message.error(validation.errors[0]);
      return Upload.LIST_IGNORE;
    }
  };

  const handleRemoveExistingImage = () => {
    setExistingImage(null);
  };

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);

      const submitData = new FormData();
      submitData.append("AmenityCategoryId", values.amenityCategoryId);
      submitData.append("Name", values.name);

      if (uploadedFile && uploadedFile.originFileObj) {
        submitData.append("iconFile", uploadedFile.originFileObj);
      }

      const response = await amenityService.updateAmenity(amenityId, submitData);
      if (response?.data) {
        message.success("Cập nhật tiện ích thành công!");
        navigate("/amenities");
      } else {
        message.error(response?.error || "Không thể cập nhật tiện ích");
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật tiện ích:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi cập nhật tiện ích. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <Spin spinning={true} tip="Đang tải thông tin tiện ích..." />
      </Card>
    );
  }

  return (
    <Card title="Chỉnh sửa tiện ích">
      <Spin spinning={categoriesLoading}>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          <Form.Item
            name="amenityCategoryId"
            label="Danh mục tiện ích"
            rules={[
              {
                required: true,
                message: "Vui lòng chọn danh mục tiện ích",
              },
            ]}
          >
            <Select
              placeholder="Chọn danh mục tiện ích"
              options={amenityCategories}
              loading={categoriesLoading}
            />
          </Form.Item>

          <Form.Item
            name="name"
            label="Tên tiện ích"
            rules={[
              {
                required: true,
                message: "Vui lòng nhập tên tiện ích",
              },
            ]}
          >
            <Input placeholder="Nhập tên tiện ích" />
          </Form.Item>

          {existingImage && (
            <>
              <Form.Item label="Icon hiện tại">
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                    padding: "8px",
                    border: "1px solid #f0f0f0",
                    borderRadius: "4px",
                  }}
                >
                  <img
                    src={existingImage}
                    alt="existing-icon"
                    style={{
                      width: "100px",
                      height: "100px",
                      objectFit: "contain",
                      borderRadius: "4px",
                    }}
                  />
                  <Button
                    danger
                    onClick={handleRemoveExistingImage}
                  >
                    Xóa icon hiện tại
                  </Button>
                </div>
              </Form.Item>
            </>
          )}

          <Form.Item label="Icon tiện ích">
            <Upload
              listType="picture-card"
              maxCount={1}
              beforeUpload={handleBeforeUpload}
              onChange={handleUploadChange}
            >
              <div>
                <PlusOutlined />
                <div className="mt-2">Tải lên</div>
              </div>
            </Upload>
            <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
              Tối đa 1 ảnh. Định dạng: JPG, PNG, GIF. Dung lượng tối đa: 5MB.
            </Text>
          </Form.Item>

          {uploadErrors.length > 0 && (
            <Alert
              message="Lỗi upload ảnh"
              description={uploadErrors.join(", ")}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {uploadedFile && (
            <Alert
              message="Trạng thái ảnh"
              description={`${uploadedFile.name} - ${formatFileSize(uploadedFile.size)}`}
              type="success"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Form.Item>
            <Space>
              <Button onClick={() => navigate("/amenities")}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit" loading={submitting}>
                Cập nhật
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default AmenityEdit;
