
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { Steps, Form, Input, InputNumber, Button, Card, Divider, Upload, message, Alert, Typography, Space, Spin, Checkbox, Collapse, Row, Col, Empty, Skeleton, Select } from "antd";
import { validateImage, formatFileSize } from "../../utils/imageValidator";
import hotelService from "../../services/hotelService";
import amenityService from "../../services/amenityService";
import locationService from "../../services/locationService";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import { useWatch } from "antd/es/form/Form";

const { Step } = Steps;
const { Text } = Typography;

const Step1 = ({ data, onNext }) => {
  const [form] = Form.useForm();
  const [uploadedFile, setUploadedFile] = useState([]);
  const [uploadErrors, setUploadErrors] = useState([]);
  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(false);

  useEffect(() => {
    form.setFieldsValue(data);
    if (data.image && Array.isArray(data.image)) {
      setUploadedFile(data.image);
    }
  }, [data, form]);

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        setLocationsLoading(true);
        const response = await locationService.getAllLocations();
        if (response?.data) {
          const locationOptions = response.data.map((location) => ({
            value: location.id,
            label: location.name,
          }));
          setLocations(locationOptions);
        }
      } catch (error) {
        console.error("Lỗi khi tải danh sách địa điểm:", error);
        message.error("Không thể tải danh sách địa điểm");
      } finally {
        setLocationsLoading(false);
      }
    };
    fetchLocations();
  }, []);

  const handleUploadChange = ({ fileList: newFileList }) => {
    setUploadedFile(newFileList);
  };

  const handleBeforeUpload = (file) => {
    const validation = validateImage(file);

    if (validation.isValid) {
      setUploadErrors([]);
      message.success(`Upload ảnh thành công: ${file.name}`);
      console.log("Uploaded file:", uploadedFile);
      return false;
    } else {
      setUploadErrors(validation.errors);
      message.error(validation.errors[0]);
      return Upload.LIST_IGNORE;
    }
  };

  const handleFinish = (values) => {
    if (uploadedFile.length === 0) {
      message.error("Vui lòng chọn ảnh khách sạn");
      return;
    }
    onNext({ ...values, image: uploadedFile });
  };

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item
        name="hotelName"
        label="Tên khách sạn"
        rules={[{ required: true, message: "Vui lòng nhập tên khách sạn" }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="address"
        label="Địa chỉ khách sạn"
        rules={[{ required: true, message: "Vui lòng nhập địa chỉ khách sạn" }]}
      >
        <Input />
      </Form.Item>
            <Form.Item
        name="locationId"
        label="Địa điểm"
        rules={[{ required: true, message: "Vui lòng chọn địa điểm" }]}
      >
        <Select
          placeholder="Chọn địa điểm"
          options={locations}
          loading={locationsLoading}
          showSearch
          filterOption={(input, option) =>
            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
          }
        />
      </Form.Item>
      <Form.Item
        name="phone"
        label="Số điện thoại"
        rules={[{ required: true, message: "Vui lòng nhập số điện thoại" }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="email"
        label="Email"
        rules={[{ required: true, type: "email", message: "Vui lòng nhập email hợp lệ" }]}
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="description"
        label="Mô tả khách sạn"
      >
        <Input.TextArea rows={4} />
      </Form.Item>
      <Form.Item
        name="checkInTime"
        label="Thời gian nhận phòng"
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="checkOutTime"
        label="Thời gian trả phòng"
      >
        <Input />
      </Form.Item>
      <Form.Item
        name="image"
        label="Hình ảnh khách sạn"
      >
        <Upload
          listType="picture-card"
          fileList={uploadedFile}
          onChange={handleUploadChange}
          beforeUpload={handleBeforeUpload}
          maxCount={5}
          multiple={true}
        >
          {uploadedFile.length >= 5 ? null : (
            <div>
              <PlusOutlined />
              <div className="mt-2">Tải lên</div>
            </div>
          )}
        </Upload>

        <Text type="secondary" style={{ display: "block", marginTop: 8 }}>Tối đa 5 ảnh. Ảnh đầu sẽ là ảnh chính.</Text>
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
      {uploadedFile.length > 0 && (
        <Alert
          message="Trạng thái ảnh"
          description={
            <ul>
              {uploadedFile.map((file, index) => (
                <li key={file.uid || index}>
                  {file.name} - {file.size ? formatFileSize(file.size) : "Đã tải"}
                  {index === 0 && <strong> (Ảnh chính)</strong>}
                </li>
              ))}
            </ul>
          }
          type="success"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      <Button type="primary" htmlType="submit">
        Tiếp theo
      </Button>
    </Form>
  );
};

const Step3 = ({ data = {}, onPrev, onSubmit, onSelectionChange = () => { }, isLoading }) => {
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [fetchError, setFetchError] = useState("");
  const [selectedCategoryIds, setSelectedCategoryIds] = useState(data.amenityCategoryIds ?? []);
  const [selectedAmenityIds, setSelectedAmenityIds] = useState(data.amenityIds ?? []);

  useEffect(() => {
    const loadCategories = async () => {
      setLoadingCategories(true);
      setFetchError("");
      try {
        const response = await amenityService.getAmenityCategories();
        setCategories(response?.data ?? []);
      } catch (error) {
        console.error("Lỗi khi tải danh sách tiện ích:", error);
        const fallbackMessage =
          error?.response?.data?.message ||
          error?.message ||
          "Không thể tải danh sách tiện ích.";
        setFetchError(fallbackMessage);
      } finally {
        setLoadingCategories(false);
      }
    };

    loadCategories();
  }, []);

  useEffect(() => {
    onSelectionChange({
      amenityCategoryIds: selectedCategoryIds,
      amenityIds: selectedAmenityIds,
    });
  }, [selectedCategoryIds, selectedAmenityIds, onSelectionChange]);

  const handleCategoryChange = (category, checked) => {
    const amenityIdsInCategory = (category.amenities ?? []).map((amenity) => amenity.id);
    setSelectedCategoryIds((prev) => {
      if (checked) {
        return prev.includes(category.id) ? prev : [...prev, category.id];
      }
      return prev.filter((id) => id !== category.id);
    });
    setSelectedAmenityIds((prev) => {
      if (checked) {
        return Array.from(new Set([...prev, ...amenityIdsInCategory]));
      }
      return prev.filter((id) => !amenityIdsInCategory.includes(id));
    });
  };

  const handleAmenityChange = (categoryId, amenityId, checked) => {
    const nextAmenityIds = checked
      ? Array.from(new Set([...selectedAmenityIds, amenityId]))
      : selectedAmenityIds.filter((id) => id !== amenityId);
    setSelectedAmenityIds(nextAmenityIds);

    if (checked) {
      setSelectedCategoryIds((prev) =>
        prev.includes(categoryId) ? prev : [...prev, categoryId]
      );
    } else {
      const category = categories.find((item) => item.id === categoryId);
      const hasOtherSelected = (category?.amenities ?? [])
        .filter((amenity) => amenity.id !== amenityId)
        .some((amenity) => nextAmenityIds.includes(amenity.id));
      if (!hasOtherSelected) {
        setSelectedCategoryIds((prev) => prev.filter((id) => id !== categoryId));
      }
    }
  };

  return (
    <div>
      <div style={{ marginTop: 24 }}>
        <Text type="secondary">Tích chọn nhóm tiện ích trước, sau đó đánh dấu từng tiện ích trong nhóm.</Text>
      </div>

      {fetchError && (
        <Alert
          message="Lỗi tải tiện ích"
          description={fetchError}
          type="warning"
          showIcon
          style={{ marginTop: 16 }}
        />
      )}

      <div style={{ marginTop: 16 }}>
        {loadingCategories ? (
          <Skeleton active paragraph={{ rows: 4 }} />
        ) : categories.length > 0 ? (
          <Collapse ghost expandIconPosition="end">
            {categories.map((category) => (
              <Collapse.Panel
                key={category.id}
                header={
                  <Space align="center">
                    <Checkbox
                      checked={selectedCategoryIds.includes(category.id)}
                      onChange={(event) =>
                        handleCategoryChange(category, event.target.checked)
                      }
                      onClick={(event) => event.stopPropagation()}
                    />
                    <div>
                      <Text strong>{category.name}</Text>
                      <Text type="secondary">({category.amenities?.length || 0} tiện ích)</Text>
                    </div>
                  </Space>
                }
              >
                <Row gutter={[16, 16]}>
                  {(category.amenities ?? []).map((amenity) => (
                    <Col key={amenity.id} xs={24} sm={12} md={8}>
                      <Checkbox
                        checked={selectedAmenityIds.includes(amenity.id)}
                        onChange={(event) =>
                          handleAmenityChange(category.id, amenity.id, event.target.checked)
                        }
                      >
                        <Space align="center">
                          <Text>{amenity.name}</Text>
                        </Space>
                      </Checkbox>
                    </Col>
                  ))}
                  {(category.amenities ?? []).length === 0 && (
                    <Col span={24}>
                      <Empty description="Chưa có tiện ích" />
                    </Col>
                  )}
                </Row>
              </Collapse.Panel>
            ))}
          </Collapse>
        ) : (
          <Empty description="Chưa có danh mục tiện ích" />
        )}
      </div>

      <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
        <Button onClick={onPrev} disabled={isLoading}>
          Quay lại
        </Button>
        <Button type="primary" onClick={onSubmit} loading={isLoading}>
          {isLoading ? "Đang gửi..." : "Gửi dữ liệu"}
        </Button>
      </div>
    </div>
  );
};
const Step2 = ({ data, onPrev, onNext }) => {
  const [form] = Form.useForm();
  const floorsData = Form.useWatch("floors", form) || [];

  const generateRoomNumbers = (floorIndex, roomCount) => {
    const floorId = floorIndex + 1;
    const rooms = [];
    for (let i = 1; i <= roomCount; i++) {
      const roomNum = parseInt(`${floorId}${i.toString().padStart(2, '0')}`);
      rooms.push(roomNum);
    }
    return rooms;
  };

  const onFinish = (values) => {
    const finalData = values.floors.map((floorItem, index) => {
      const floorId = index + 1;
      const rooms = [];

      for (let i = 1; i <= floorItem.roomCount; i++) {
        const roomNum = parseInt(`${floorId}${i.toString().padStart(2, '0')}`);
        rooms.push(roomNum);
       }

      return {
        id: floorId,
        rooms: rooms
      };
    });
    onNext({ ...data, floors: finalData });
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
    >
      <Form.List name="floors">
        {(fields, { add, remove }) => (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {fields.map(({ key, name, ...restField }, index) => {
                const roomCount = floorsData?.[index]?.roomCount || 0;
                const roomNumbers = generateRoomNumbers(index, roomCount);

                return (
                  <Card
                    key={key}
                    size="small"
                    title={`Tầng ${index + 1}`}
                    extra={
                      fields.length > 1 ? (
                        <DeleteOutlined onClick={() => remove(name)} style={{ color: 'red' }} />
                      ) : null
                    }
                  >
                    <Form.Item
                      {...restField}
                      name={[name, 'roomCount']}
                      label="Số lượng phòng"
                      rules={[{ required: true, message: 'Nhập số phòng' }]}
                    >
                      <InputNumber min={1} max={50} style={{ width: '100%' }} placeholder="VD: 10" />
                    </Form.Item>

                    {roomCount > 0 && (
                      <div style={{ marginTop: 12, padding: '8px 12px', backgroundColor: '#f5f5f5', borderRadius: 4 }}>
                        <Text strong>Danh sách phòng:</Text>
                        <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.6 }}>
                          {roomNumbers.join(', ')}
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>

            <Form.Item style={{ marginTop: 16 }}>
              <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                Thêm tầng mới
              </Button>
            </Form.Item>
          </>
        )}
      </Form.List>

      <div style={{ marginTop: 20, display: "flex", gap: 8 }}>
        <Button onClick={onPrev}>Quay lại</Button>
        <Button type="primary" htmlType="submit">
          Tiếp theo
        </Button>
      </div>
    </Form>
  );
};

export const HotelCreate = () => {
  const [current, setCurrent] = useState(0);
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const handleSaveData = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
    setCurrent((prev) => prev + 1);
  };

  const handlePrev = () => {
    setCurrent((prev) => Math.max(prev - 1, 0));
  };

  const handleAmenitySelectionChange = useCallback(
    (payload) => {
      setFormData((prev) => ({ ...prev, ...payload }));
    },
    [setFormData]
  );

  const handleFinalSubmit = async () => {
    try {
      setIsLoading(true);

      const submitData = new FormData();
      submitData.append('Name', formData.hotelName);
      submitData.append('Address', formData.address);
      submitData.append('PhoneNumber', formData.phone);
      submitData.append('Email', formData.email);
      submitData.append('Description', formData.description || '');
      submitData.append('CheckInTime', formData.checkInTime || '');
      submitData.append('CheckOutTime', formData.checkOutTime || '');
      submitData.append('LocationId', formData.locationId || '');
      submitData.append('AmenityIds', JSON.stringify(formData.amenityIds || []));
      submitData.append('Floors', JSON.stringify(formData.floors || []));
      formData.image.forEach((file, index) => {
        const fileObj = file.originFileObj || file;
        submitData.append('Images', fileObj);
      });
      console.log("Dữ liệu gửi đi:", formData.floors);

      const response = await hotelService.createHotel(submitData);

      message.success("Tạo khách sạn thành công!");

      console.log("Phản hồi từ server:", response);
      setFormData({});
      setCurrent(0);
    } catch (error) {
      console.error("Lỗi khi gửi dữ liệu:", error);
      message.error(
        error.response?.data?.message ||
        'Lỗi khi gửi dữ liệu đến server. Vui lòng thử lại.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const steps = [
    {
      title: "Khách sạn",
      content: <Step1 data={formData} onNext={handleSaveData} />,
    },
    {
      title: "Phòng",
      content: <Step2 data={formData} onPrev={handlePrev} onNext={handleSaveData} />,
    },
    {
      title: "Tiện ích",
      content: (
        <Step3
          data={formData}
          onPrev={handlePrev}
          onSubmit={handleFinalSubmit}
          onSelectionChange={handleAmenitySelectionChange}
          isLoading={isLoading}
        />
      ),
    },

  ];

  return (
    <Spin spinning={isLoading} tip="Đang xử lý...">
      <Card title="Quản lý Form bằng State">
        <Steps current={current} items={steps} style={{ marginBottom: 20 }} />
        <div className="w-4/5 mb-4">
          {steps[current].content}
        </div>
        <Divider />
      </Card>
    </Spin>
  );
}
