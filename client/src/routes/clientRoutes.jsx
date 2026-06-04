import React from 'react';
import { Navigate } from 'react-router-dom'; // Có thể bỏ Navigate nếu không dùng ở đâu khác
import LayoutClient from '../components/layout/LayoutClient';
import SearchPage from '../pages/SearchPage';
import HotelPage from '../pages/HotelPage';
import BookingPage from '../pages/BookingPage';
import CheckoutPage from '../pages/CheckoutPage';
import PaymentSuccessPage from '../pages/PaymentSuccessPage';
import PaymentErrorPage from '../pages/PaymentErrorPage';
import LoginPages from '../pages/LoginPages';
import ProfilePage from '../pages/ProfilePage';
import MyBookingsPage from '../pages/MyBookingsPage';
import HomePage from '../pages/HomePage';
import DestinationPage from '../pages/DestinationPage';

export const clientRoutes = [
  {
    path: '/',
    element: <LayoutClient />,
    children: [
        { index: true, element: <HomePage /> }, 
        { path: 'search', element: <SearchPage /> },
        { path: 'hotel/:id', element: <HotelPage /> },
        { path: 'destination/:cityName', element: <DestinationPage /> },
        { path: 'booking', element: <BookingPage /> },
        { path: 'checkout', element: <CheckoutPage /> },
        { path: 'payment-success', element: <PaymentSuccessPage /> },
        { path: 'payment-error', element: <PaymentErrorPage /> },
        { path: 'profile', element: <ProfilePage /> },
        { path: 'my-bookings', element: <MyBookingsPage /> },
    ]
  },
  {
    path: '/login',
    element: <LoginPages />,
  }
];