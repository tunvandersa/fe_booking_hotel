import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, Table, Typography, DatePicker } from 'antd';
import { UserOutlined, ShopOutlined, ShoppingCartOutlined, DollarOutlined } from '@ant-design/icons';
import statisticsService from '../services/statisticsService';
import dayjs from 'dayjs';

const { Title } = Typography;

export const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const year = selectedDate ? selectedDate.year() : dayjs().year();
        const month = selectedDate ? selectedDate.month() + 1 : null;
        
        const response = await statisticsService.getDashboardData(year, month);
        setData(response.data || response); 
      } catch (error) {
        console.error("Failed to fetch dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate]);

  const getCurrentViewTitle = () => {
      if (!selectedDate) return `Doanh thu năm ${dayjs().year()}`;
      return `Doanh thu tháng ${selectedDate.month() + 1}/${selectedDate.year()}`;
  };

  if (loading && !data) return <div style={{ padding: '24px' }}>Đang tải dữ liệu...</div>;
  if (!data) return <div style={{ padding: '24px' }}>Không có dữ liệu.</div>;

  const { summary, revenueChart, bookingStats } = data;

  // Columns for Booking Stats Table
  const bookingColumns = [
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (text) => {
        const map = {
            'Pending': 'Chờ xử lý',
            'Confirmed': 'Đã xác nhận',
            'Cancelled': 'Đã hủy',
            'Completed': 'Hoàn thành'
        }
        return map[text] || text;
      }
    },
    {
      title: 'Số lượng',
      dataIndex: 'count',
      key: 'count',
    },
  ];

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <Title level={2} style={{ margin: 0 }}>Tổng quan hệ thống</Title>
        <DatePicker 
            picker="month" 
            onChange={(date) => setSelectedDate(date)} 
            placeholder="Chọn tháng (Để trống xem cả năm)" 
            style={{ width: 250 }}
        />
      </div>
      
      {/* Summary Cards */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng doanh thu"
              value={summary.totalRevenue}
              prefix={<DollarOutlined />}
              formatter={(value) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng đơn đặt phòng"
              value={summary.totalBookings}
              prefix={<ShoppingCartOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng người dùng"
              value={summary.totalUsers}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Tổng khách sạn"
              value={summary.totalHotels}
              prefix={<ShopOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        {/* Revenue Chart (Simple CSS Bar Chart) */}
        <Col span={16}>
          <Card title={getCurrentViewTitle()}>
            <div style={{ display: 'flex', alignItems: 'flex-end', height: '300px', gap: '8px', paddingBottom: '20px', overflowX: 'auto' }}>
              {revenueChart.map((item, index) => {
                 const maxRevenue = Math.max(...revenueChart.map(r => r.revenue), 1); 
                 const heightPercentage = (item.revenue / maxRevenue) * 100;
                 return (
                    <div key={index} style={{ flex: 1, minWidth: '30px', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyItems: 'flex-end', justifyContent: 'flex-end' }}>
                         <div 
                           style={{ 
                               width: '60%', 
                               height: `${heightPercentage}%`, 
                               backgroundColor: '#1890ff', 
                               borderRadius: '4px 4px 0 0',
                               transition: 'height 0.5s',
                               minHeight: item.revenue > 0 ? '4px' : '0'
                           }} 
                           title={`${item.revenue.toLocaleString()} VND`}
                         >
                         </div>
                         <div style={{ marginTop: '8px', fontSize: '12px', whiteSpace: 'nowrap' }}>{item.label}</div>
                    </div>
                 )
              })}
            </div>
          </Card>
        </Col>
        
        {/* Booking Stats Table */}
        <Col span={8}>
          <Card title="Thống kê trạng thái đặt phòng">
            <Table 
                dataSource={bookingStats} 
                columns={bookingColumns} 
                rowKey="status" 
                pagination={false}
                size="small"
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};
