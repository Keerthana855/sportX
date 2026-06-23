import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const createOrder = createAsyncThunk('orders/create', async (orderData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/orders', orderData);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to place order');
  }
});

export const fetchMyOrders = createAsyncThunk('orders/myOrders', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders/myorders');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
  }
});

export const fetchOrderById = createAsyncThunk('orders/fetchOne', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Order not found');
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/orders/${id}/cancel`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to cancel order');
  }
});

// Admin
export const fetchAllOrders = createAsyncThunk('orders/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const query = new URLSearchParams(params).toString();
    const { data } = await api.get(`/admin/orders?${query}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch orders');
  }
});

export const updateOrderStatus = createAsyncThunk('orders/updateStatus', async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/admin/orders/${id}/status`, body);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update order status');
  }
});

const orderSlice = createSlice({
  name: 'orders',
  initialState: {
    myOrders:  [],
    allOrders: [],
    current:   null,
    pages:     1,
    total:     0,
    loading:   false,
    error:     null
  },
  reducers: {
    clearCurrentOrder: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(createOrder.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(fetchMyOrders.pending,   (s) => { s.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.loading = false; s.myOrders = a.payload; })
      .addCase(fetchMyOrders.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(fetchOrderById.pending,   (s) => { s.loading = true; })
      .addCase(fetchOrderById.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(fetchOrderById.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(cancelOrder.fulfilled, (s, a) => {
        s.myOrders = s.myOrders.map((o) => o._id === a.payload._id ? a.payload : o);
        if (s.current?._id === a.payload._id) s.current = a.payload;
      })

      .addCase(fetchAllOrders.pending,   (s) => { s.loading = true; })
      .addCase(fetchAllOrders.fulfilled, (s, a) => {
        s.loading    = false;
        s.allOrders  = a.payload.orders;
        s.pages      = a.payload.pages;
        s.total      = a.payload.total;
      })
      .addCase(fetchAllOrders.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(updateOrderStatus.fulfilled, (s, a) => {
        s.allOrders = s.allOrders.map((o) => o._id === a.payload._id ? a.payload : o);
      });
  }
});

export const { clearCurrentOrder, clearError } = orderSlice.actions;
export default orderSlice.reducer;
