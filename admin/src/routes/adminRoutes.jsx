import LayoutAdmin from '../components/layout/LayoutAdmin.jsx';
import { Dashboard } from '../pages/Dashboard.jsx';
import { HotelCreate } from '../pages/hotel/HotelCreate.jsx';
import { HotelEdit } from '../pages/hotel/HotelEdit.jsx';
import HotelList from '../pages/hotel/HotelList.jsx';
import RoomTypeList from '../pages/roomtype/RoomTypeList.jsx';
import RoomTypeCreate from '../pages/roomtype/RoomTypeCreate.jsx';
import RoomTypeEdit from '../pages/roomtype/RoomTypeEdit.jsx';
import RoomTypeCategoryCreate from '../pages/roomtype/RoomTypeCategoryCreate.jsx';
import RoomList from '../pages/room/RoomList.jsx';
import RoomCreate from '../pages/room/RoomCreate.jsx';
import InventoryManagement from '../pages/inventory/InventoryManagement.jsx';
import UserManagement from '../pages/user/UserManagement.jsx';
import BookingManagement from '../pages/booking/BookingManagement.jsx';
import AmenityList from '../pages/amenity/AmenityList.jsx';
import AmenityCreate from '../pages/amenity/AmenityCreate.jsx';
import AmenityEdit from '../pages/amenity/AmenityEdit.jsx';
import AmenityCategoryCreate from '../pages/amenity/AmenityCategoryCreate.jsx';
import FloorList from '../pages/floor/FloorList.jsx';
import FloorCreate from '../pages/floor/FloorCreate.jsx';
import FloorEdit from '../pages/floor/FloorEdit.jsx';
import Login from '../pages/auth/Login.jsx';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';

const adminRoutes = [
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <LayoutAdmin />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'hotels', element: <HotelList /> },
      { path: 'hotels/create', element: <HotelCreate /> },
      { path: 'hotels/:id/edit', element: <HotelEdit /> },
      { path: 'amenities', element: <AmenityList /> },
      { path: 'amenities/create', element: <AmenityCreate /> },
      { path: 'amenities/category/create', element: <AmenityCategoryCreate /> },
      { path: 'amenities/:amenityId/edit', element: <AmenityEdit /> },
      { path: 'room-types/create', element: <RoomTypeCreate />},
      { path: 'room-types', element: <RoomTypeList /> },
      { path: 'room-types/edit/:id', element: <RoomTypeEdit /> },
      { path: 'room-types/category/create', element: <RoomTypeCategoryCreate /> },
      { path: 'rooms', element: <RoomList /> },
      { path: 'rooms/create', element: <RoomCreate /> },
      { path: 'floors', element: <FloorList /> },
      { path: 'floors/create', element: <FloorCreate /> },
      { path: 'floors/:id/edit', element: <FloorEdit /> },
      { path: 'inventory', element: <InventoryManagement /> },
      { path: 'users', element: <UserManagement /> },
      { path: 'bookings', element: <BookingManagement /> },
    ],
  },
];

export default adminRoutes;
