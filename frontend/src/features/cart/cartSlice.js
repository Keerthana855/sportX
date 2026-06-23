import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/cart');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch cart');
  }
});

export const addToCart = createAsyncThunk('cart/add', async (item, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/cart', item);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to add to cart');
  }
});

export const updateCartItem = createAsyncThunk('cart/update', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/cart/${itemId}`, { quantity });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update cart');
  }
});

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId, { rejectWithValue }) => {
  try {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to remove from cart');
  }
});

export const clearCart = createAsyncThunk('cart/clear', async (_, { rejectWithValue }) => {
  try {
    await api.delete('/cart');
    return [];
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to clear cart');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    clearCartLocal: (state) => { state.items = []; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending,    (s) => { s.loading = true; })
      .addCase(fetchCart.fulfilled,  (s, a) => { s.loading = false; s.items = a.payload.items || []; })
      .addCase(fetchCart.rejected,   (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(addToCart.pending,    (s) => { s.loading = true; })
      .addCase(addToCart.fulfilled,  (s, a) => { s.loading = false; s.items = a.payload.items || []; })
      .addCase(addToCart.rejected,   (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(updateCartItem.fulfilled, (s, a) => { s.items = a.payload.items || []; })
      .addCase(removeFromCart.fulfilled, (s, a) => { s.items = a.payload.items || []; })
      .addCase(clearCart.fulfilled,      (s) => { s.items = []; });
  }
});

// Selectors
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, item) => {
    const price = item.product?.discountPrice || item.product?.price || 0;
    return sum + price * item.quantity;
  }, 0);

export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
