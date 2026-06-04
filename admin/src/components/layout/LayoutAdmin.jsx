import React, { useEffect, useState } from 'react'
import Navbar from './NavBar'
import { Outlet, useNavigate } from 'react-router-dom'
import { Layout, Dropdown, Button, Space, message, Avatar, Badge } from 'antd'
import { DownOutlined, UserOutlined } from '@ant-design/icons'
import { useHotel } from '../../hooks/useHotel'
import hotelService from '../../services/hotelService'
import authService from '../../services/authService'

const { Header } = Layout

const LayoutAdmin = () => {
  const { selectedHotel, setCurrentHotel } = useHotel()
  const [hotels, setHotels] = useState([])
  const [loadingHotels, setLoadingHotels] = useState(false)
  const navigate = useNavigate()
  const currentUser = authService.getCurrentUser()

  useEffect(() => {
    let isMounted = true

    const fetchHotels = async () => {
      try {
        setLoadingHotels(true)
        const response = await hotelService.getAll()
        if (isMounted) {
          setHotels(response?.data || [])
        }
      } catch (error) {
        console.error('Lỗi khi tải danh sách khách sạn:', error)
        if (isMounted) {
          message.error('Không thể tải danh sách khách sạn')
        }
      } finally {
        if (isMounted) {
          setLoadingHotels(false)
        }
      }
    }

    fetchHotels()
    return () => {
      isMounted = false
    }
  }, [])

  const handleSelectHotel = (hotelId) => {
    const hotel = hotels.find((h) => h.id === hotelId)
    if (hotel) {
      setCurrentHotel({ id: hotel.id, name: hotel.name })
      message.success(`Đã chọn: ${hotel.name}`)
    }
  }

  const hotelMenu = {
    items: hotels.map((hotel) => ({
      key: hotel.id,
      label: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span>{hotel.name}</span>
        </div>
      ),
      onClick: () => handleSelectHotel(hotel.id),
    })),
  }

  const handleLogout = () => {
    authService.logout()
    message.success('Đăng xuất thành công!')
    navigate('/login')
  }

  const userMenu = {
    items: [
      {
        key: 'profile',
        label: `👤 ${currentUser?.username || 'Admin'}`,
        disabled: true,
      },
      {
        key: 'email',
        label: `📧 ${currentUser?.email || ''}`,
        disabled: true,
      },
      {
        type: 'divider',
      },
      {
        key: 'logout',
        label: '🚪 Đăng xuất',
        danger: true,
        onClick: handleLogout,
      },
    ],
  }

  return (
    <div className='flex flex-col h-screen' style={{ backgroundColor: '#f5f7fa' }}>
      {/* Header */}
      <Header
        style={{
          backgroundColor: '#002140',
          padding: '0 32px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 12px rgba(0, 0, 0, 0.15)',
          height: 70,
          zIndex: 10,
        }}
      >
        {/* Logo & Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              fontSize: 28,
              fontWeight: 'bold',
              color: 'white',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            Hotel Admin
          </div>
        </div>

        {/* Right Side */}
        <Space size={24} style={{ marginRight: 0 }}>
          {/* Khách sạn được chọn */}
          {selectedHotel && (
            <div
              style={{
                height: 40,
                padding: '0 12px',
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                borderRadius: 8,
                color: 'white',
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                backdropFilter: 'blur(10px)',
              }}
            >
              <Badge
                color='#52c41a'
                text={
                  <span style={{ color: 'white', fontSize: 14 }}>
                    ✓ {selectedHotel.name}
                  </span>
                }
              />
            </div>
          )}

          {/* Dropdown chọn khách sạn */}
          <Dropdown menu={hotelMenu} trigger={['click']} placement='bottomRight'>
            <Button
              type='primary'
              style={{
                backgroundColor: 'rgba(255, 255, 255, 0.25)',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                color: 'white',
                fontWeight: 500,
                padding: '6px 16px',
                height: 40,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
              loading={loadingHotels}
            >
              {selectedHotel ? selectedHotel.name : 'Chọn khách sạn'}
              <DownOutlined style={{ fontSize: 12 }} />
            </Button>
          </Dropdown>

          {/* User Menu */}
          <Dropdown menu={userMenu} trigger={['click']} placement='bottomRight'>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: 8,
                transition: 'background-color 0.3s',
              }}
              className='hover-user-menu'
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent'
              }}
            >
              <Avatar
                icon={<UserOutlined />}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  color: 'white',
                }}
              />
              <span style={{ color: 'white', fontWeight: 500 }}>{currentUser?.username || 'Admin'}</span>
            </div>
          </Dropdown>
        </Space>
      </Header>

      {/* Main Content */}
      <div className='flex flex-1 overflow-hidden'>
        <Navbar />
        <div
          className='flex-1 p-6 overflow-auto'
          style={{
            backgroundColor: '#f5f7fa',
          }}
        >
          <Outlet />
        </div>
      </div>

      <style>{`
        .hover-user-menu {
          transition: all 0.3s ease;
        }
      `}</style>
    </div>
  )
}

export default LayoutAdmin