import React, { useState, useEffect } from "react";
import { 
  Form, 
  Input, 
  Button, 
  Card, 
  Upload, 
  message, 
  Alert, 
  Typography, 
  Space, 
  Spin, 
  Select 
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import amenityService from "../../services/amenityService";
import { validateImage, formatFileSize } from "../../utils/imageValidator";

const { Text } = Typography;

export const AmenityCreate = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  const [uploadedFile, setUploadedFile] = useState([]); 
  const [uploadErrors, setUploadErrors] = useState([]);
  
  const [amenityCategories, setAmenityCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);

  useEffect(() => {
    fetchAmenityCategories();
  }, []);

  const fetchAmenityCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await amenityService.getAmenityCategories();
      if (response?.data) {
        const categories = response.data.map((category) => ({
          value: category.id,
          label: category.name,
        }));
        setAmenityCategories(categories);
      }
    } catch (error) {
      console.error("Lỗi khi tải danh mục tiện ích:", error);
      message.error("Không thể tải danh mục tiện ích");
    } finally {
      setCategoriesLoading(false);
    }
  };


  const handleUploadChange = ({ fileList: newFileList }) => {
    setUploadedFile(newFileList);
  };

  // 2. Validate trước khi upload
  const handleBeforeUpload = (file) => {
    const validation = validateImage(file);
    if (validation.isValid) {
      setUploadErrors([]);
      message.success(`Đã chọn ảnh: ${file.name}`);
      return false; 
    } else {
      setUploadErrors(validation.errors);
      message.error(validation.errors[0]);
      return Upload.LIST_IGNORE;
    }
  };

  const handleRemove = () => {
    setUploadedFile([]);
    setUploadErrors([]);
  };

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);

      const submitData = new FormData();
      submitData.append("AmenityCategoryId", values.amenityCategoryId);
      submitData.append("Name", values.name);

      if (uploadedFile.length > 0) {
        submitData.append("Image", uploadedFile[0].originFileObj);
      }

      const response = await amenityService.createAmenity(submitData);
      
      if (response?.data) {
        message.success("Thêm tiện ích thành công!");
        navigate("/amenities");
      } else {
        message.error(response?.error || "Không thể thêm tiện ích");
      }
    } catch (error) {
      console.error("Lỗi khi thêm tiện ích:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi thêm tiện ích. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Thêm tiện ích mới">
      <Spin spinning={categoriesLoading}>
        <Form form={form} layout="vertical" onFinish={handleFinish}>
          
          <Form.Item
            name="amenityCategoryId"
            label="Danh mục tiện ích"
            rules={[
              { required: true, message: "Vui lòng chọn danh mục tiện ích" },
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
              { required: true, message: "Vui lòng nhập tên tiện ích" },
            ]}
          >
            <Input placeholder="Nhập tên tiện ích" />
          </Form.Item>

          <Form.Item label="Icon tiện ích">
            <Upload
              listType="picture-card"
              fileList={uploadedFile} 
              maxCount={1}
              beforeUpload={handleBeforeUpload}
              onChange={handleUploadChange}
              onRemove={handleRemove}
              accept="image/png, image/jpeg, image/gif" 
            >
              {uploadedFile.length >= 1 ? null : (
                <div>
                  <PlusOutlined />
                  <div className="mt-2">Tải lên</div>
                </div>
              )}
            </Upload>
            <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
              Tối đa 1 ảnh. Định dạng: JPG, PNG, GIF. Dung lượng tối đa: 5MB.
            </Text>
          </Form.Item>

          {uploadErrors.length > 0 && (
            <Alert
              message="Lỗi ảnh"
              description={uploadErrors.join(", ")}
              type="error"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          {uploadedFile.length > 0 && uploadedFile[0].originFileObj && (
            <Alert
              message="Đã chọn ảnh"
              description={`${uploadedFile[0].name} - ${formatFileSize(uploadedFile[0].size)}`}
              type="info"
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
                Thêm tiện ích
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default AmenityCreate;