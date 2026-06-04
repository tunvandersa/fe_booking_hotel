import React, { useState } from "react";
import { Form, Input, Button, Card, message, Typography, Space } from "antd";
import { useNavigate } from "react-router-dom";
import amenityService from "../../services/amenityService";

const { Title } = Typography;

const AmenityCategoryCreate = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);
      const response = await amenityService.createAmenityCategory(values.name);
      
      if (response?.data) {
        message.success("Thêm danh mục tiện ích thành công!");
        navigate("/amenities");
      } else {
        message.error(response?.message || "Không thể thêm danh mục tiện ích");
      }
    } catch (error) {
      console.error("Lỗi khi thêm danh mục tiện ích:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi thêm danh mục tiện ích. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Thêm danh mục tiện ích mới">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          name="name"
          label="Tên danh mục tiện ích"
          rules={[
            { required: true, message: "Vui lòng nhập tên danh mục tiện ích" },
            { min: 2, message: "Tên danh mục phải có ít nhất 2 ký tự" },
            { max: 100, message: "Tên danh mục không được quá 100 ký tự" },
          ]}
        >
          <Input placeholder="Nhập tên danh mục tiện ích (VD: Phòng tắm, Phòng ngủ, Tiện ích chung...)" />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button onClick={() => navigate("/amenities")}>
              Hủy
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Thêm danh mục
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default AmenityCategoryCreate;
