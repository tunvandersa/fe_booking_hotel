import React, { useState } from "react";
import { Form, Input, Button, Card, message, Space } from "antd";
import { useNavigate } from "react-router-dom";
import roomtypeService from "../../services/roomtypeService";

const RoomTypeCategoryCreate = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);
      const response = await roomtypeService.createCategory({
        name: values.name,
      });

      if (response?.data) {
        message.success("Thêm danh mục loại phòng thành công!");
        navigate("/room-types");
      } else {
        message.error(response?.message || "Không thể thêm danh mục loại phòng");
      }
    } catch (error) {
      console.error("Lỗi khi thêm danh mục loại phòng:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi thêm danh mục loại phòng. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Thêm danh mục loại phòng mới">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        style={{ maxWidth: 600 }}
      >
        <Form.Item
          name="name"
          label="Tên danh mục loại phòng"
          rules={[
            { required: true, message: "Vui lòng nhập tên danh mục loại phòng" },
            { min: 2, message: "Tên danh mục phải có ít nhất 2 ký tự" },
            { max: 100, message: "Tên danh mục không được quá 100 ký tự" },
          ]}
        >
          <Input placeholder="Nhập tên danh mục loại phòng (VD: Phòng đơn, Phòng đôi, Suite...)" />
        </Form.Item>

        <Form.Item>
          <Space>
            <Button onClick={() => navigate("/room-types")}>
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

export default RoomTypeCategoryCreate;
