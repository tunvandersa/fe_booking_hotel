import React, { useState, useEffect } from "react";
import { Form, Input, Button, Card, Upload, message, Alert, Typography, Space, Spin, Select, Checkbox } from "antd";
import { validateImage, formatFileSize } from "../../utils/imageValidator";
import hotelService from "../../services/hotelService";
import locationService from "../../services/locationService";
import amenityService from "../../services/amenityService";
import { PlusOutlined } from "@ant-design/icons";
import { useParams, useNavigate } from "react-router-dom";
import { getThumbnailUrl } from "../../utils/cloudinaryHelper";
const { Text } = Typography;

export const HotelEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadedFile, setUploadedFile] = useState([]);
  const [uploadErrors, setUploadErrors] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [locations, setLocations] = useState([]);
  const [locationsLoading, setLocationsLoading] = useState(false);
  const [amenityCategories, setAmenityCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [selectedAmenityIds, setSelectedAmenityIds] = useState([]);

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

    const fetchAmenityCategories = async () => {
        setLoadingCategories(true);
        try {
            const response = await amenityService.getAmenityCategories();
            setAmenityCategories(response?.data ?? []);
        } catch (error) {
            console.error("Lỗi khi tải danh sách tiện ích:", error);
            message.error("Không thể tải danh sách tiện ích");
        } finally {
            setLoadingCategories(false);
        }
    };

    fetchLocations();
    fetchAmenityCategories();
  }, []);

  useEffect(() => {
    const fetchHotel = async () => {
      try {
        setLoading(true);
        const response = await hotelService.getById(id);
        if (response?.data) {
          const data = response.data;
          // Set loading to false before setting form values to ensure Form is rendered
          setLoading(false);
          
          form.setFieldsValue({
            name: data.name,
            address: data.address,
            phoneNumber: data.phoneNumber,
            email: data.email,
            locationId: data.locationId,
            description: data.description,
            checkInTime: data.checkInTime,
            checkOutTime: data.checkOutTime,
            status: data.status,
          });
          console.log("Fetched hotel data:", data);

          if (Array.isArray(data.imageUrls)) {
            setExistingImages(data.imageUrls);
          }

          // Set selected amenities
          if (Array.isArray(data.amenities)) {
            setSelectedAmenityIds(data.amenities.map(a => a.id || a.Id));
          }
        } else {
          message.error("Không thể tải thông tin khách sạn");
          navigate("/hotels");
          setLoading(false);
        }
      } catch (error) {
        console.error("Lỗi khi tải khách sạn:", error);
        message.error("Không thể tải thông tin khách sạn");
        navigate("/hotels");
        setLoading(false);
      }
    };

    if (id) {
      fetchHotel();
    }
  }, [id, form, navigate]);

  const handleUploadChange = ({ fileList: newFileList }) => {
    setUploadedFile(newFileList);
  };

  const handleBeforeUpload = (file) => {
    const validation = validateImage(file);
    if (validation.isValid) {
      setUploadErrors([]);
      message.success(`Chọn ảnh thành công: ${file.name}`);
      return false;
    } else {
      setUploadErrors(validation.errors);
      message.error(validation.errors[0]);
      return Upload.LIST_IGNORE;
    }
  };
  const handleRemoveExistingImage = (imageName) => {
    setExistingImages(existingImages.filter(img => img.imageUrl !== imageName));
  };

  const handleAmenityChange = (amenityId, checked) => {
    if (checked) {
        setSelectedAmenityIds([...selectedAmenityIds, amenityId]);
    } else {
        setSelectedAmenityIds(selectedAmenityIds.filter(id => id !== amenityId));
    }
  };

  const handleFinish = async (values) => {
    try {
      setSubmitting(true);

      const submitData = new FormData();
      submitData.append('Name', values.name);
      submitData.append('Address', values.address);
      submitData.append('PhoneNumber', values.phoneNumber);
      submitData.append('Email', values.email);
      submitData.append('Description', values.description || '');
      submitData.append('CheckInTime', values.checkInTime || '');
      submitData.append('CheckOutTime', values.checkOutTime || '');
      submitData.append('Status', values.status);
      submitData.append('AmenityIds', JSON.stringify(selectedAmenityIds || []));

      // Add existing images
      if (existingImages.length > 0) {
        submitData.append('ExistingImageUrls', JSON.stringify(existingImages));
      }

      // Add new images
      uploadedFile.forEach((file) => {
        if (file.originFileObj) {
          submitData.append('Images', file.originFileObj);
        }
      });

      await hotelService.updateHotel(id, submitData);
      message.success("Cập nhật khách sạn thành công!");
      navigate("/hotels");
    } catch (error) {
      console.error("Lỗi khi cập nhật khách sạn:", error);
      message.error(
        error.response?.data?.message ||
        'Lỗi khi cập nhật khách sạn. Vui lòng thử lại.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <Spin spinning={true} tip="Đang tải thông tin khách sạn..." />
      </Card>
    );
  }

  return (
    <Card title="Chỉnh sửa khách sạn">
      <Form form={form} layout="vertical" onFinish={handleFinish}>
        <Form.Item
          name="name"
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
          name="phoneNumber"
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
          name="status"
          label="Trạng thái"
          rules={[{ required: true, message: "Vui lòng chọn trạng thái" }]}
        >
          <Select>
            <Select.Option value={0}>Nháp</Select.Option>
            <Select.Option value={1}>Đang cài đặt</Select.Option>
            <Select.Option value={2}>Sẵn sàng</Select.Option>
            <Select.Option value={3}>Hoạt động</Select.Option>
            <Select.Option value={4}>Không hoạt động</Select.Option>
          </Select>
        </Form.Item>

        {existingImages.length > 0 && (
          <>
            <Form.Item label="Ảnh hiện tại">
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', padding: '8px', border: '1px solid #f0f0f0', borderRadius: '4px' }}>
                {existingImages.map((img, index) => {
                  const imageUrl = getThumbnailUrl(img, 100, 100);
                  const key = img || `img-${index}`;
                  return (
                    <div key={key} style={{ position: 'relative' }}>
                      <img
                        src={imageUrl}
                        alt="existing"
                        style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                      />
                      <Button
                        danger
                        size="small"
                        style={{
                          position: 'absolute',
                          top: 0,
                          right: 0
                        }}
                        onClick={() => handleRemoveExistingImage(img)}
                      >
                        Xóa
                      </Button>
                      {index === 0 && <Text style={{ fontSize: '12px' }}>Ảnh chính</Text>}
                    </div>
                  );
                })}
              </div>
            </Form.Item>
          </>
        )}

        <Form.Item label="Hình ảnh khách sạn">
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
          <Text type="secondary" style={{ display: "block", marginTop: 8 }}>
            Tối đa 5 ảnh. Ảnh đầu sẽ là ảnh chính.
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

        {uploadedFile.length > 0 && (
          <Alert
            message="Trạng thái ảnh"
            description={
              <ul>
                {uploadedFile.map((file, index) => (
                  <li key={file.uid || index}>
                    {file.name} {file.size ? `- ${formatFileSize(file.size)}` : ""}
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

        <Form.Item label="Tiện ích khách sạn" style={{ marginTop: 24 }}>
            {loadingCategories ? (
                <Text type="secondary">Đang tải danh sách tiện ích...</Text>
            ) : amenityCategories.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'row', gap: '30px', flexWrap: 'wrap' }}>
                    {amenityCategories.map(category => (
                        <div key={category.id} style={{ minWidth: '200px' }}>
                            <Text strong style={{ display: 'block', marginBottom: '12px', fontSize: '16px' }}>
                                {category.name}
                            </Text>

                            <div style={{ display: 'flex', flexDirection: 'column', flexWrap: 'wrap', gap: '8px' }}>
                                {(category.amenities ?? []).length > 0 ? (
                                    category.amenities.map(amenity => (
                                        <Checkbox
                                            key={amenity.id}
                                            checked={selectedAmenityIds.includes(amenity.id)}
                                            onChange={(e) => handleAmenityChange(amenity.id, e.target.checked)}
                                        >
                                            {amenity.name}
                                        </Checkbox>
                                    ))
                                ) : (
                                    <Text type="secondary" style={{ fontSize: '12px' }}>Không có tiện ích</Text>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <Text type="secondary">Chưa có tiện ích nào</Text>
            )}
        </Form.Item>

        <Form.Item>
          <Space>
            <Button onClick={() => navigate("/hotels")}>
              Hủy
            </Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              Cập nhật
            </Button>
          </Space>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default HotelEdit;

