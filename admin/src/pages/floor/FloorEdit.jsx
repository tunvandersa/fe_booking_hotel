import React, { useState, useEffect } from "react";
import { Form, InputNumber, Button, Card, message, Space, Spin, Typography } from "antd";
import { useNavigate, useParams } from "react-router-dom";
import floorService from "../../services/floorService";

const { Text } = Typography;

const FloorEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [floor, setFloor] = useState(null);

  useEffect(() => {
    fetchFloor();
  }, [id]);

  const fetchFloor = async () => {
    try {
      setLoading(true);
      const response = await floorService.getFloorById(id);
      if (response?.data) {
        setFloor(response.data);
        form.setFieldsValue({
          floorNumber: response.data.floorNumber,
        });
      } else {
        message.error("Không tìm thấy thông tin tầng");
        navigate("/floors");
      }
    } catch (error) {
      console.error("Lỗi khi tải thông tin tầng:", error);
      message.error("Không thể tải thông tin tầng");
      navigate("/floors");
    } finally {
      setLoading(false);
    }
  };

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);
      const response = await floorService.updateFloor(id, {
        floorNumber: values.floorNumber,
      });

      if (response?.data) {
        message.success("Cập nhật tầng thành công!");
        navigate("/floors");
      } else {
        message.error(response?.message || "Không thể cập nhật tầng");
      }
    } catch (error) {
      console.error("Lỗi khi cập nhật tầng:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi cập nhật tầng. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Chỉnh sửa tầng">
      <Spin spinning={loading}>
        {floor && (
          <div style={{ marginBottom: 16 }}>
            <Text type="secondary">
              Khách sạn ID: {floor.hotelId} | Số phòng: {floor.roomCount}
            </Text>
          </div>
        )}
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          style={{ maxWidth: 600 }}
        >
          <Form.Item
            name="floorNumber"
            label="Số tầng"
            rules={[
              { required: true, message: "Vui lòng nhập số tầng" },
              { type: 'number', min: 0, message: "Số tầng phải lớn hơn hoặc bằng 0" },
            ]}
          >
            <InputNumber
              placeholder="Nhập số tầng (VD: 1, 2, 3...)"
              style={{ width: '100%' }}
              min={0}
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button onClick={() => navigate("/floors")}>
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

export default FloorEdit;
