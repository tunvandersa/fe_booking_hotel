// Thay 'your_cloud_name' bằng Cloud Name của bạn trong Dashboard Cloudinary
const CLOUD_NAME = "dkayevknr"; 
const BASE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/`;

export const getImageUrl = (imageName) => {
    if (!imageName) return "https://via.placeholder.com/150"; // Ảnh mặc định nếu null
    
    // Nếu trong DB bạn lưu cả đường dẫn full (http...) thì trả về luôn
    if (imageName.startsWith("http")) return imageName;

    // Nếu chỉ lưu tên (ví dụ: "room_101.jpg")
    return `${BASE_URL}${imageName}`;
};

// Hàm nâng cao: Lấy ảnh đã resize (tối ưu tốc độ tải)
export const getThumbnailUrl = (imageName, width = 300, height = 200) => {
    if (!imageName) return "https://via.placeholder.com/300x200";
    // Thêm tham số transform: w_300,h_200,c_fill
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_${width},h_${height},c_fill/${imageName}`;
};