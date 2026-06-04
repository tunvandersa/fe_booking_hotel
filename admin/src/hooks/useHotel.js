import { useDispatch, useSelector } from "react-redux";
import { setCurrentHotel, clearCurrentHotel, setIsLoading } from "../redux/hotelSlice";

export function useHotel() {
  const dispatch = useDispatch();
  const selectedHotel = useSelector((state) => state.hotel.currentHotel);
  const isLoading = useSelector((state) => state.hotel.isLoading);

  return {
    selectedHotel,
    isLoading,
    setCurrentHotel: (hotel) => dispatch(setCurrentHotel(hotel)),
    clearCurrentHotel: () => dispatch(clearCurrentHotel()),
    setIsLoading: (loading) => dispatch(setIsLoading(loading)),
  };
}
