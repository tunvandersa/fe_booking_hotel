/**
 * Utility để kiểm tra định dạng và hợp lệ của ảnh
 */

// Các định dạng ảnh được phép
export const ALLOWED_IMAGE_FORMATS = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
};

// Kích thước tối đa (bytes) - 5MB
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

/**
 * Kiểm tra xem file có phải là ảnh không
 * @param {File} file - File cần kiểm tra
 * @returns {boolean}
 */
export const isImageFile = (file) => {
  if (!file) return false;
  return Object.keys(ALLOWED_IMAGE_FORMATS).includes(file.type);
};

/**
 * Kiểm tra định dạng ảnh theo MIME type
 * @param {string} mimeType - MIME type (ví dụ: 'image/jpeg')
 * @returns {boolean}
 */
export const isValidImageMimeType = (mimeType) => {
  return Object.keys(ALLOWED_IMAGE_FORMATS).includes(mimeType);
};

/**
 * Kiểm tra định dạng ảnh theo phần mở rộng file
 * @param {string} filename - Tên file
 * @returns {boolean}
 */
export const isValidImageExtension = (filename) => {
  if (!filename) return false;
  
  const extension = '.' + filename.split('.').pop().toLowerCase();
  const allExtensions = Object.values(ALLOWED_IMAGE_FORMATS).flat();
  
  return allExtensions.includes(extension);
};

/**
 * Kiểm tra kích thước file ảnh
 * @param {File} file - File cần kiểm tra
 * @param {number} maxSize - Kích thước tối đa (bytes), mặc định 5MB
 * @returns {boolean}
 */
export const isValidImageSize = (file, maxSize = MAX_IMAGE_SIZE) => {
  if (!file) return false;
  return file.size <= maxSize;
};

/**
 * Kiểm tra toàn bộ ảnh (MIME type + kích thước)
 * @param {File} file - File cần kiểm tra
 * @param {number} maxSize - Kích thước tối đa (bytes)
 * @returns {object} - { isValid: boolean, errors: string[] }
 */
export const validateImage = (file, maxSize = MAX_IMAGE_SIZE) => {
  const errors = [];

  if (!file) {
    errors.push('File không tồn tại');
    return { isValid: false, errors };
  }

  if (!isImageFile(file)) {
    errors.push(`Định dạng không hợp lệ. Chỉ hỗ trợ: ${Object.keys(ALLOWED_IMAGE_FORMATS).join(', ')}`);
  }

  if (!isValidImageSize(file, maxSize)) {
    const sizeMB = (maxSize / (1024 * 1024)).toFixed(2);
    errors.push(`Kích thước ảnh vượt quá ${sizeMB}MB`);
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Chuyển đổi kích thước file sang định dạng dễ đọc
 * @param {number} bytes - Kích thước (bytes)
 * @returns {string}
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Lấy MIME type từ tên file
 * @param {string} filename - Tên file
 * @returns {string|null}
 */
export const getMimeTypeFromFilename = (filename) => {
  if (!filename) return null;
  
  const extension = '.' + filename.split('.').pop().toLowerCase();
  
  for (const [mimeType, extensions] of Object.entries(ALLOWED_IMAGE_FORMATS)) {
    if (extensions.includes(extension)) {
      return mimeType;
    }
  }
  
  return null;
};
