import React, { useState, useEffect } from "react";
import { Form, Divider, Select, AutoComplete, Input, InputNumber, Button, Card, Upload, message, Alert, Typography, Spin, Checkbox, Space } from "antd";
import { validateImage, formatFileSize } from "../../utils/imageValidator";
import { PlusOutlined } from "@ant-design/icons";
import { useHotel } from "../../hooks/useHotel";
import roomtypeService from "../../services/roomtypeService";
import amenityService from "../../services/amenityService";
import { useParams, useNavigate } from "react-router-dom";
import { getThumbnailUrl } from "../../utils/cloudinaryHelper";

const { Text } = Typography;

const RoomTypeEdit = () => {
    const [form] = Form.useForm();
    const { id } = useParams();
    const navigate = useNavigate();
    const { selectedHotel } = useHotel();
    const [uploadedFile, setUploadedFile] = useState([]);
    const [uploadErrors, setUploadErrors] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [amenityCategories, setAmenityCategories] = useState([]);
    const [roomTypeCategories, setRoomTypeCategories] = useState([]);
    const [loadingCategories, setLoadingCategories] = useState(false);
    const [loadingData, setLoadingData] = useState(false);
    const [selectedAmenityIds, setSelectedAmenityIds] = useState([]);
    const [roomTypeData, setRoomTypeData] = useState(null);
    const [existingImages, setExistingImages] = useState([]);

    if (!selectedHotel) {
        return (
            <Card>
                <Alert
                    message="Chưa chọn khách sạn"
                    description="Vui lòng chọn khách sạn từ header trước khi chỉnh sửa loại phòng"
                    type="warning"
                    showIcon
                />
            </Card>
        );
    }

    useEffect(() => {
        if (id) {
            fetchRoomTypeData();
            fetchAmenityCategories();
            fetchRoomTypeCategories();
        }
    }, [id]);

    const fetchRoomTypeData = async () => {
        setLoadingData(true);
        try {
            const response = await roomtypeService.getRoomTypeById(id);
            const data = response?.data;
            console.log("Fetched room type data:", data);
            setRoomTypeData(data);
            
            form.setFieldsValue({
                roomTypeName: data?.roomTypeCategoryId,
                description: data?.description,
                price: data?.pricePerNight,
                area: data?.area,
                capacity: data?.capacity,
                maxAdults: data?.maxAdults,
                maxChildren: data?.maxChildren,
                extraAdultPrice: data?.extraAdultPrice,
                extraChildPrice: data?.extraChildPrice,
            });

            // Set existing images
            if (Array.isArray(data?.imageUrls) && data.imageUrls.length > 0) {
                setExistingImages(data.imageUrls);
            }

            // Set selected amenities
            if (Array.isArray(data?.amenities)) {
                setSelectedAmenityIds(data.amenities.map(a => a.id));
            }
        } catch (error) {
            console.error("Lỗi khi tải dữ liệu loại phòng:", error);
            message.error("Không thể tải dữ liệu loại phòng");
            navigate("/room-types");
        } finally {
            setLoadingData(false);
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

    const handleRemoveExistingImage = (imageName) => {
        setExistingImages(existingImages.filter(img => img.imageUrl !== imageName));
    };

    const handleFinish = async (values) => {
        if (uploadedFile.length === 0 && existingImages.length === 0) {
            message.error("Vui lòng chọn hoặc giữ lại ít nhất một ảnh loại phòng");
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
            submitData.append('ExtraAdultPrice', values.extraAdultPrice || 0);
            submitData.append('ExtraChildPrice', values.extraChildPrice || 0);
            submitData.append('AmenityIds', JSON.stringify(selectedAmenityIds || []));

            // Add existing images
            if (existingImages.length > 0) {
                submitData.append('ExistingImageUrls', JSON.stringify(existingImages.map(img => img.imageUrl)));
            }

            // Add new images
            uploadedFile.forEach((file) => {
                const fileObj = file.originFileObj || file;
                submitData.append('Images', fileObj);
            });

            const response = await roomtypeService.updateRoomType(id, submitData);

            message.success("Cập nhật loại phòng thành công!");
            navigate("/room-types");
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

    if (loadingData) {
        return <Spin spinning={true} tip="Đang tải dữ liệu..." />;
    }

    return (
        <Spin spinning={isLoading} tip="Đang xử lý...">
            <Card title="Chỉnh Sửa Loại Phòng" style={{ maxWidth: "100%" }}>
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
                        label="Sức chứa (số người)"
                    >
                        <InputNumber
                            min={1}
                            max={20}
                            style={{ width: "100%" }}
                            placeholder="VD: 2"
                        />
                    </Form.Item>

                    <Form.Item
                        name="maxAdults"
                        label="Số khách tối đa"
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
                        name="extraAdultPrice"
                        label="Phí thêm người lớn (VND)"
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
                        name="extraChildPrice"
                        label="Phí thêm trẻ em (VND)"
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

                    {existingImages.length > 0 && (
                        <>
                            <Form.Item label="Ảnh hiện tại">
                                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', padding: '8px', border: '1px solid #f0f0f0', borderRadius: '4px' }}>
                                    {existingImages.map((img, index) => {
                                        const imageUrl = getThumbnailUrl(img.imageUrl, 100, 100);
                                        return (
                                            <div key={img.imageUrl} style={{ position: 'relative' }}>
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
                                                    onClick={() => handleRemoveExistingImage(img.imageUrl)}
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

                    <Form.Item
                        name="image"
                        label="Thêm ảnh mới cho loại phòng"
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
                            Tối đa 5 ảnh mới.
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
                            message="Trạng thái ảnh mới"
                            description={
                                <ul>
                                    {uploadedFile.map((file, index) => (
                                        <li key={file.uid || index}>
                                            {file.name} - {file.size ? formatFileSize(file.size) : "Đã tải"}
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
                            <div style={{ display: 'flex', flexDirection: 'row', gap: '30px' }}>
                                {amenityCategories.map(category => (
                                    <div key={category.id}>
                                        <Text strong style={{ display: 'block', marginBottom: '12px', fontSize: '16px' }}>
                                            {category.name}
                                        </Text>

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
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Text type="secondary">Chưa có tiện ích nào</Text>
                        )}
                    </Form.Item>

                    <Space style={{ marginTop: 24 }}>
                        <Button onClick={() => navigate("/room-types")}>Hủy</Button>
                        <Button type="primary" htmlType="submit" loading={isLoading}>
                            {isLoading ? "Đang lưu..." : "Lưu thay đổi"}
                        </Button>
                    </Space>
                </Form>

            </Card>
        </Spin>
    );
};

export default RoomTypeEdit;
