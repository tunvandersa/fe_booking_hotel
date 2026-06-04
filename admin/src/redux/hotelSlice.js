import { createSlice, current } from '@reduxjs/toolkit';

const initialState = {
  currentHotel: null,
  isLoading: false,
};

const hotelSlice = createSlice({
  name: 'hotel',
  initialState,
  reducers: {
    setCurrentHotel: (state, action) => {
      state.currentHotel = action.payload;
    },
    clearCurrentHotel: (state) => {
      state.currentHotel = null;
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

export const { setCurrentHotel, clearCurrentHotel, setIsLoading } = hotelSlice.actions;
export default hotelSlice.reducer;
