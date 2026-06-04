import React, { useState, useEffect } from "react";
import { Form, Divider, Select, AutoComplete, Input, InputNumber, Button, Card, Upload, message, Alert, Typography, Spin, Checkbox, Space } from "antd";
import { validateImage, formatFileSize } from "../../utils/imageValidator";
import { PlusOutlined } from "@ant-design/icons";
import { useHotel } from "../../hooks/useHotel";
import roomtypeService from "../../services/roomtypeService";
import amenityService from "../../services/amenityService";

const { Text } = Typography;

const RoomTypeCreate = () => {
    const [form] = Form.useForm();
    const { selectedHotel } = useHotel();
    const [uploadedFile, setUploadedFile] = useState([]);
    const [uploadErrors, setUploadErrors] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [amenityCategories, setAmenityCategories] = useState([]);
    const [roomTypeCategories, setRoomTypeCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [selectedAmenityIds, setSelectedAmenityIds] = useState([]);


    if (!selectedHotel) {
        return (
            <Card>
                <Alert
                    message="Chưa chọn khách sạn"
                    description="Vui lòng chọn khách sạn từ header trước khi tạo loại phòng"
                    type="warning"
                    showIcon
                />
            </Card>
        );
    }

    useEffect(() => {
        fetchAmenityCategories();
        fetchRoomTypeCategories();
    }, []);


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

    const fetchRoomTypeCategories = async () => {
        try {
            const response = await roomtypeService.getAllCategories();
            setRoomTypeCategories(response?.data || []);
        } catch (error) {
            console.error("Lỗi khi tải danh mục loại phòng:", error);
            message.error("Không thể tải danh mục loại phòng");
        }
    };

    const handleAmenityChange = (amenityId, checked) => {
        if (checked) {
            setSelectedAmenityIds([...selectedAmenityIds, amenityId]);
        } else {
            setSelectedAmenityIds(selectedAmenityIds.filter(id => id !== amenityId));
        }
    };
    const handleUploadChange = ({ fileList: newFileList }) => {
        setUploadedFile(newFileList);
    };

    const handleBeforeUpload = (file) => {
        const validation = validateImage(file);

        if (validation.isValid) {
            setUploadErrors([]);
            message.success(`Upload ảnh thành công: ${file.name}`);
            return false;
        } else {
            setUploadErrors(validation.errors);
            message.error(validation.errors[0]);
            return Upload.LIST_IGNORE;
        }
    };

    const handleFinish = async (values) => {
        if (uploadedFile.length === 0) {
            message.error("Vui lòng chọn ảnh loại phòng");
            return;
        }

        if (!values.roomTypeName) {
            message.error("Vui lòng chọn loại phòng");
            return;
        }

        try {
            setIsLoading(true);

            const submitData = new FormData();

            submitData.append('HotelId', selectedHotel.id);
            submitData.append('RoomTypeCategoryId', values.roomTypeName);
            submitData.append('Description', values.description || '');
            submitData.append('PricePerNight', values.price);
            submitData.append('Area', values.area || 0);
            submitData.append('Capacity', values.capacity || 2);
            submitData.append('MaxAdults', values.maxAdults || 2);
            submitData.append('MaxChildren', values.maxChildren || 0);
            submitData.append('ExtraAdultFee', values.extraAdultFee || 0);
            submitData.append('ExtraChildFee', values.extraChildFee || 0);
            submitData.append('AmenityIds', JSON.stringify(selectedAmenityIds || []));

            uploadedFile.forEach((file) => {
                const fileObj = file.originFileObj || file;
                submitData.append('Images', fileObj);
            });

            const response = await roomtypeService.createRoomType(submitData);

            message.success("Tạo loại phòng thành công!");
            form.resetFields();
            setUploadedFile([]);
            setSelectedAmenityIds([]);
        } catch (error) {
            console.error("Lỗi khi gửi dữ liệu:", error);
            message.error("Lỗi khi gửi dữ liệu đến server. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    };
    const options = roomTypeCategories.map((cat) => ({
        value: cat.id,
        label: cat.name,
    }));

    return (
        <Spin spinning={isLoading} tip="Đang xử lý...">
            <Card title="Tạo Loại Phòng Mới" style={{ maxWidth: "100%" }}>
                <Alert
                    message={`Khách sạn: ${selectedHotel.name}`}
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                />

                <Form form={form} layout="vertical" onFinish={handleFinish}>
                    <Form.Item
                        name="roomTypeName"
                        label="Tên loại phòng"
                        rules={[{ required: true, message: "Vui lòng nhập tên loại phòng" }]}
                    >
                        <Select
                            options={options}
                            placeholder="Select a Room Type..."
                        />

                    </Form.Item>

                    <Form.Item
                        name="description"
                        label="Mô tả loại phòng"
                        rules={[{ required: true, message: "Vui lòng nhập mô tả loại phòng" }]}
                    >
                        <Input.TextArea
                            rows={4}
                            placeholder="Mô tả chi tiết về loại phòng này"
                        />
                    </Form.Item>

                    <Form.Item
                        name="price"
                        label="Giá phòng (VND)"
                        rules={[{ required: true, message: "Vui lòng nhập giá phòng" }]}
                    >
                        <InputNumber
                            min={0}
                            step={100000}
                            style={{ width: "100%" }}
                            placeholder="VD: 500000"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="area"
                        label="Diện tích phòng (m²)"
                    >
                        <InputNumber
                            min={0}
                            step={0.1}
                            style={{ width: "100%" }}
                            placeholder="VD: 25.5"
                        />
                    </Form.Item>

                    <Form.Item
                        name="capacity"
                        label="Sức chứa (số giường)"
                        initialValue={2}
                        rules={[{ required: true, message: "Vui lòng nhập sức chứa" }]}
                    >
                        <InputNumber
                            min={1}
                            max={10}
                            style={{ width: "100%" }}
                            placeholder="VD: 2"
                        />
                    </Form.Item>

                    <Form.Item
                        name="maxAdults"
                        label="Số người lớn tối đa"
                        initialValue={2}
                        rules={[{ required: true, message: "Vui lòng nhập số người lớn tối đa" }]}
                    >
                        <InputNumber
                            min={1}
                            max={10}
                            style={{ width: "100%" }}
                            placeholder="VD: 2"
                        />
                    </Form.Item>

                    <Form.Item
                        name="maxChildren"
                        label="Số trẻ em tối đa"
                        initialValue={0}
                        rules={[{ required: true, message: "Vui lòng nhập số trẻ em tối đa" }]}
                    >
                        <InputNumber
                            min={0}
                            max={10}
                            style={{ width: "100%" }}
                            placeholder="VD: 0"
                        />
                    </Form.Item>

                    <Form.Item
                        name="extraAdultFee"
                        label="Phí thêm người lớn (VND)"
                        initialValue={0}
                        rules={[{ required: true, message: "Vui lòng nhập phí thêm người lớn" }]}
                    >
                        <InputNumber
                            min={0}
                            step={10000}
                            style={{ width: "100%" }}
                            placeholder="VD: 100000"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="extraChildFee"
                        label="Phí thêm trẻ em (VND)"
                        initialValue={0}
                        rules={[{ required: true, message: "Vui lòng nhập phí thêm trẻ em" }]}
                    >
                        <InputNumber
                            min={0}
                            step={10000}
                            style={{ width: "100%" }}
                            placeholder="VD: 50000"
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/\$\s?|(,*)/g, '')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="image"
                        label="Hình ảnh loại phòng"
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

                    <Form.Item label="Tiện ích phòng" style={{ marginTop: 24 }}>
                        {loadingCategories ? (
                            <Text type="secondary">Đang tải danh sách tiện ích...</Text>
                        ) : amenityCategories.length > 0 ? (
                            // Thay đổi ở đây: Bỏ div bao ngoài cùng, hoặc giữ lại nếu muốn padding
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '30px' }}>
                                {amenityCategories.map(category => (
                                    <div key={category.id}>
                                        {/* 1. Hiển thị tên Category */}
                                        <Text strong style={{ display: 'block', marginBottom: '12px', fontSize: '16px' }}>
                                            {category.name}
                                        </Text>

                                        {/* 2. Hiển thị danh sách Checkbox thuộc Category đó */}
                                        <div style={{ display: 'flex', flexDirection: 'column', flexWrap: 'wrap', gap: '16px' }}>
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
                                        {/* Đường kẻ mờ ngăn cách các nhóm (tùy chọn) */}

                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Text type="secondary">Chưa có tiện ích nào</Text>
                        )}
                    </Form.Item>
                    <Space style={{ marginTop: 24 }}>
                        <Button htmlType="reset">Xóa dữ liệu</Button>
                        <Button type="primary" htmlType="submit" loading={isLoading}>
                            {isLoading ? "Đang lưu..." : "Tạo loại phòng"}
                        </Button>
                    </Space>
                </Form>

            </Card>
        </Spin>
    );
};

export default RoomTypeCreate;
