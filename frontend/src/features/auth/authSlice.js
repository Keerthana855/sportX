import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

const user = JSON.parse(localStorage.getItem('sportxUser') || 'null');

export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/login', credentials);
    localStorage.setItem('sportxUser', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Login failed');
  }
});

export const register = createAsyncThunk('auth/register', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/auth/register', userData);
    localStorage.setItem('sportxUser', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Registration failed');
  }
});

export const fetchProfile = createAsyncThunk('auth/fetchProfile', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/auth/profile');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch profile');
  }
});

export const updateProfile = createAsyncThunk('auth/updateProfile', async (userData, { rejectWithValue }) => {
  try {
    const { data } = await api.put('/auth/profile', userData);
    localStorage.setItem('sportxUser', JSON.stringify(data));
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed');
  }
});

export const toggleWishlist = createAsyncThunk('auth/toggleWishlist', async (productId, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/auth/wishlist/${productId}`);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Wishlist update failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:    user || null,
    profile: null,
    loading: false,
    error:   null
  },
  reducers: {
    logout: (state) => {
      localStorage.removeItem('sportxUser');
      state.user    = null;
      state.profile = null;
    },
    clearError: (state) => { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      // login
      .addCase(login.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(login.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(login.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })
      // register
      .addCase(register.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(register.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(register.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })
      // fetchProfile
      .addCase(fetchProfile.pending,   (s) => { s.loading = true; })
      .addCase(fetchProfile.fulfilled, (s, a) => { s.loading = false; s.profile = a.payload; })
      .addCase(fetchProfile.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })
      // updateProfile
      .addCase(updateProfile.fulfilled, (s, a) => { s.user = a.payload; })
      // wishlist
      .addCase(toggleWishlist.fulfilled, (s, a) => {
        if (s.profile) s.profile.wishlist = a.payload.wishlist;
      });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
