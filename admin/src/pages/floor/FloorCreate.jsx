import React, { useState, useEffect } from "react";
import { Form, InputNumber, Button, Card, message, Space, Select, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import floorService from "../../services/floorService";
import hotelService from "../../services/hotelService";

const FloorCreate = () => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [hotels, setHotels] = useState([]);
  const [hotelsLoading, setHotelsLoading] = useState(false);

  useEffect(() => {
    fetchHotels();
  }, []);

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

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);
      const response = await floorService.createFloor({
        hotelId: values.hotelId,
        floorNumber: values.floorNumber,
      });

      if (response?.data) {
        message.success("Thêm tầng thành công!");
        navigate("/floors");
      } else {
        message.error(response?.message || "Không thể thêm tầng");
      }
    } catch (error) {
      console.error("Lỗi khi thêm tầng:", error);
      message.error(
        error.response?.data?.message || "Lỗi khi thêm tầng. Vui lòng thử lại."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card title="Thêm tầng mới">
      <Spin spinning={hotelsLoading}>
        <Form
          form={form}
          layout="vertical"
          onFinish={handleFinish}
          style={{ maxWidth: 600 }}
        >
          <Form.Item
            name="hotelId"
            label="Khách sạn"
            rules={[
              { required: true, message: "Vui lòng chọn khách sạn" },
            ]}
          >
            <Select
              placeholder="Chọn khách sạn"
              options={hotels}
              loading={hotelsLoading}
              showSearch
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>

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
                Thêm tầng
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Spin>
    </Card>
  );
};

export default FloorCreate;
