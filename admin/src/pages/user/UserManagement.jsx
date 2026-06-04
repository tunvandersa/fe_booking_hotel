import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Space, Popconfirm, message, Modal, Form, Input, Typography, Avatar, Tag, Select } from 'antd';
import { EditOutlined, DeleteOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import userService from '../../services/userService';

const { Option } = Select;

const UserManagement = () => {
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [form] = Form.useForm();



    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await userService.getAllUsers();
            setUsers(res.data || res); // Handle if response is wrapped or direct array
        } catch (error) {
            console.error(error);
            message.error('Lỗi tải danh sách người dùng');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, userName) => {
        try {
            setDeleting(true);
            await userService.deleteUser(id);
            message.success(`Đã xóa người dùng ${userName}`);
            fetchUsers();
        } catch (error) {
            console.error(error);
            message.error('Lỗi xóa người dùng');
        } finally {
            setDeleting(false);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        form.setFieldsValue({
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            userName: user.userName,
            phoneNumber: user.phoneNumber,
            address: user.address,
            role: user.role || 'User',
        });
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            // Clean up undefined values
            if (!values.phoneNumber) values.phoneNumber = '';
            if (!values.address) values.address = '';
            
            await userService.updateUser(editingUser.id, values);
            message.success('Cập nhật thành công');
            setIsModalOpen(false);
            fetchUsers();
        } catch (error) {
            console.error(error);
            message.error('Cập nhật thất bại');
        }
    };

    const columns = [
        {
            title: 'Avatar',
            key: 'avatar',
            width: 80,
            render: (_, record) => (
                <Avatar src={record.avatar} icon={<UserOutlined />} />
            ),
        },
        {
            title: 'ID',
            dataIndex: 'id',
            key: 'id',
            width: 50,
        },
        {
            title: 'Họ tên',
            key: 'fullName',
            render: (text, record) => (
                <div>
                     <div>{record.lastName} {record.firstName}</div>
                     <div style={{ fontSize: '11px', color: '#888' }}>@{record.userName}</div>
                </div>
            ),
        },
        {
            title: 'Liên hệ',
            key: 'contact',
            render: (_, record) => (
                <div>
                    <div>{record.email}</div>
                    {record.phoneNumber && <div style={{ fontSize: '12px', color: '#666' }}>SĐT: {record.phoneNumber}</div>}
                </div>
            ),
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'address',
            key: 'address',
            render: (text) => text || '-',
        },
        {
            title: 'Ngày tạo',
            dataIndex: 'createdAt',
            key: 'createdAt',
            render: (text) => text ? dayjs(text).format('DD/MM/YYYY HH:mm') : '-',
            width: 150,
        },
        {
            title: 'Vai trò',
            dataIndex: 'role',
            key: 'role',
            render: (role) => {
                let color = role === 'Admin' ? 'geekblue' : role === 'Staff' ? 'green' : 'default';
                return (
                    <Tag color={color} key={role}>
                        {role ? role.toUpperCase() : 'USER'}
                    </Tag>
                );
            },
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                 <Space size="small">
                    <Button 
                        icon={<EditOutlined />} 
                        onClick={() => handleEdit(record)}
                        type="primary"
                        size="small"
                    >
                        Sửa
                    </Button>
                    <Popconfirm
                        title="Xóa người dùng"
                        description={`Bạn có chắc chắn muốn xóa ${record.userName}?`}
                        onConfirm={() => handleDelete(record.id, record.userName)}
                        okText="Có"
                        cancelText="Không"
                        okButtonProps={{ danger: true, loading: deleting }}
                    >
                        <Button icon={<DeleteOutlined />} danger size="small">
                            Xóa
                        </Button>
                    </Popconfirm>
                </Space>
            ),
        },
    ];

    return (
        <Card 
            title="Quản lý người dùng" 
            extra={
                <Button type="primary" onClick={fetchUsers}>Làm mới</Button>
            }
        >
            <Table 
                columns={columns} 
                dataSource={users} 
                rowKey="id"
                loading={loading}
                bordered
            />

            <Modal
                title="Cập nhật người dùng"
                open={isModalOpen}
                onOk={handleSave}
                onCancel={() => setIsModalOpen(false)}
            >
                <Form form={form} layout="vertical">
                    <Form.Item 
                        name="lastName" 
                        label="Họ" 
                        rules={[{ required: true, message: 'Vui lòng nhập họ' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item 
                        name="firstName" 
                        label="Tên" 
                        rules={[{ required: true, message: 'Vui lòng nhập tên' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item 
                        name="email" 
                        label="Email" 
                        rules={[
                            { required: true, message: 'Vui lòng nhập email' },
                            { type: 'email', message: 'Email không hợp lệ' }
                        ]}
                    >
                        <Input />
                    </Form.Item>
                     <Form.Item 
                        name="userName" 
                        label="Username" 
                        rules={[{ required: true, message: 'Vui lòng nhập username' }]}
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item 
                        name="phoneNumber" 
                        label="Số điện thoại" 
                    >
                        <Input />
                    </Form.Item>
                    <Form.Item 
                        name="address" 
                        label="Địa chỉ" 
                    >
                        <Input.TextArea />
                    </Form.Item>
                    <Form.Item
                        name="role"
                        label="Vai trò (Role)"
                    >
                        <Select placeholder="Chọn vai trò">
                            <Option value="Admin">Admin</Option>
                            <Option value="User">User</Option>
                            <Option value="Staff">Staff</Option>
                        </Select>
                    </Form.Item>
                </Form>
            </Modal>
        </Card>
    );
};

export default UserManagement;
