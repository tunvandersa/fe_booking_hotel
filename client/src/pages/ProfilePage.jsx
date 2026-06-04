import React, { useEffect, useState } from 'react';
import userService from '../services/userService';
import authService from '../services/authService';

function ProfilePage() {
    const [userData, setUserData] = useState({
        username: '',
        fullName: '',
        phoneNumber: '',
        email: '',
        address: ''
    });
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await userService.getProfile();
                if (response.data) {
                    setUserData(response.data);
                }
            } catch (error) {
                console.error("Failed to load profile", error);
            }
        };

        if (authService.isLoggedIn()) {
            fetchProfile();
        }
    }, []);

    const handleChange = (e) => {
        setUserData({
            ...userData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);
        try {
            await userService.updateProfile(userData);
            setMessage({ type: 'success', text: 'Cập nhật thông tin thành công!' });
            // Update local storage user info if needed
            const currentUser = authService.getUser();
            authService.setUser({ ...currentUser, ...userData });
        } catch (error) {
            setMessage({ type: 'error', text: 'Có lỗi xảy ra khi cập nhật.' });
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage(null);
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'Mật khẩu mới không khớp.' });
            return;
        }
        try {
            await userService.changePassword({
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });
            setMessage({ type: 'success', text: 'Đổi mật khẩu thành công!' });
            setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Đổi mật khẩu thất bại.' });
        }
    };

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="container mx-auto px-4 py-8">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Thông tin cá nhân</h2>
                
                {message && (
                    <div className={`p-4 mb-4 rounded-md ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {message.text}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Thông tin cơ bản */}
                    <div className="bg-white p-6 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Cập nhật thông tin</h3>
                        <form onSubmit={handleUpdateProfile} className="space-y-4">
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Tên đăng nhập</label>
                                <input 
                                    type="text" 
                                    value={userData.username} 
                                    readOnly 
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Họ và tên</label>
                                <input 
                                    type="text" 
                                    name="fullName"
                                    value={userData.fullName || ''} 
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                                <input 
                                    type="email" 
                                    name="email"
                                    value={userData.email || ''} 
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Số điện thoại</label>
                                <input 
                                    type="text" 
                                    name="phoneNumber"
                                    value={userData.phoneNumber || ''} 
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Địa chỉ</label>
                                <input 
                                    type="text" 
                                    name="address"
                                    value={userData.address || ''} 
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded hover:bg-blue-700 transition duration-300"
                            >
                                {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
                            </button>
                        </form>
                    </div>

                    {/* Đổi mật khẩu */}
                    <div className="bg-white p-6 rounded-lg shadow-sm h-fit">
                        <h3 className="text-lg font-semibold mb-4 border-b pb-2">Đổi mật khẩu</h3>
                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Mật khẩu cũ</label>
                                <input 
                                    type="password" 
                                    name="oldPassword"
                                    value={passwordData.oldPassword} 
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Mật khẩu mới</label>
                                <input 
                                    type="password" 
                                    name="newPassword"
                                    value={passwordData.newPassword} 
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-gray-700 text-sm font-bold mb-2">Xác nhận mật khẩu mới</label>
                                <input 
                                    type="password" 
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword} 
                                    onChange={handlePasswordChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-blue-500"
                                />
                            </div>
                            <button 
                                type="submit"
                                className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded hover:bg-green-700 transition duration-300"
                            >
                                Đổi mật khẩu
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfilePage;
