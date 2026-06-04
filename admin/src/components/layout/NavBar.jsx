import React, { useState, useEffect } from 'react';
import { Layout, Menu, Select, Typography, Divider } from 'antd';
import {
    HomeOutlined,
    BankOutlined,
    TeamOutlined,
    UserOutlined,
    KeyOutlined,
    TagOutlined,
    WifiOutlined,
    SettingOutlined,
    DashboardOutlined,
    CalendarOutlined,
    BulbOutlined,
    LogoutOutlined
} from '@ant-design/icons';
import { Link } from 'react-router-dom';

const { Sider } = Layout;
const { Option } = Select;
const { Title } = Typography;

const Navbar = () => {
    const items = [
        {
            key: 'dashboard',
            icon: <DashboardOutlined />,
            label: <Link to="/">Bảng điều khiển</Link>,
        },
        {
            key: 'hotel',
            icon: <HomeOutlined />,
            label: 'Quản lý khách sạn',
            children: [
                {
                    key: 'hotel-list',
                    label: <Link to="/hotels">Danh sách khách sạn</Link>,},
                {
                    key: 'hotel-add',
                    label: <Link to="/hotels/create">Thêm khách sạn</Link>,
                },
            ],
        },
        {
            key: 'room-types',
            icon: <SettingOutlined />,
            label: 'Quản lý hạng phòng',
            children: [
                {
                    key: 'room-types-list',
                    label: <Link to="/room-types">Danh sách hạng phòng</Link>,
                },
                {
                    key: 'room-types-add',
                    label: <Link to="/room-types/create">Thêm hạng phòng</Link>,
                },
                {
                    key:'room-types-categories-add',
                    label: <Link to="/room-types/category/create">Thêm danh mục hạng phòng</Link>,
                }
            ],
        },
        {
            key: 'rooms',
            icon: <BulbOutlined />,
            label: 'Quản lý phòng',
            children: [
                {
                    key: 'rooms-list',
                    label: <Link to="/rooms">Danh sách phòng</Link>,
                    
                },
                {
                    key: 'rooms-add',
                    label: <Link to="/rooms/create">Thêm phòng</Link>,
                    
                },
            ],
        },
        {
            key: 'users',
            icon: <UserOutlined />,
            label: <Link to="/users">Quản lý người dùng</Link>,
        },
        {
            key: 'bookings',
            icon: <CalendarOutlined />,
            label: <Link to="/bookings">Quản lý đặt phòng</Link>,
        },
        {
            key: 'room-inventory',
            icon: <WifiOutlined />,
            label: 'Quản lý kho phòng',
            children: [
                {
                    key: 'room-inventory-list',
                    label: <Link to="/inventory">Danh sách kho phòng</Link>,
                },
                {
                    key: 'room-block',
                    label: 'Khóa phòng',
                },
            ],
        },
        {
            key: 'amenities-hotel',
            icon: <TagOutlined />,
            label: 'Quản lý tiện ích',
            children: [
                {
                    key: 'amenities-list',
                    label: <Link to="/amenities">Danh sách tiện ích</Link>,
                },
                {
                    key: 'amenities-add',
                    label: <Link to="/amenities/create">Thêm tiện ích</Link>,
                },
            ],
        },
        {
            type: 'divider',
        },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Đăng xuất',
        },
    ];

    const [collapsed, setCollapsed] = useState(false);

    return (
        <Sider
            collapsible
            collapsed={collapsed}
            onCollapse={(value) => setCollapsed(value)}
            className="overflow-y-auto bg-white shadow-md custom-scrollbar"
            style={{
                height: '100%',
            }}
            width={250}
        >
            <div className="p-4">
                <div className="flex items-center justify-center mb-4">
                    {!collapsed && (
                        <Title level={4} className="m-0 text-blue-800">
                            Hotel Admin
                        </Title>
                    )}
                </div>
            </div>

            <Divider className="my-0" />

            <Menu
                theme="light"
                defaultSelectedKeys={['dashboard']}
                mode="inline"
                className="border-r-0"
                items={items}
            />
        </Sider>
    );
};

export default Navbar;
