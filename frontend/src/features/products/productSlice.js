import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axiosInstance';

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const query = new URLSearchParams(params).toString();
      const { data } = await api.get(`/products?${query}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch products');
    }
  }
);

export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products/featured');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch featured');
    }
  }
);

export const fetchProduct = createAsyncThunk(
  'products/fetchOne',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/products/${id}`);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Product not found');
    }
  }
);

export const createProduct = createAsyncThunk(
  'products/create',
  async (productData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/products', productData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create product');
    }
  }
);

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ id, ...productData }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/products/${id}`, productData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to update product');
    }
  }
);

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/products/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to delete product');
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items:    [],
    featured: [],
    current:  null,
    page:     1,
    pages:    1,
    total:    0,
    brands:   [],
    categories: [],
    loading:  false,
    error:    null
  },
  reducers: {
    clearCurrentProduct: (state) => { state.current = null; },
    clearError: (state) => { state.error = null; }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        s.loading    = false;
        s.items      = a.payload.products;
        s.page       = a.payload.page;
        s.pages      = a.payload.pages;
        s.total      = a.payload.total;
        s.brands     = a.payload.brands || [];
        s.categories = a.payload.categories || [];
      })
      .addCase(fetchProducts.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(fetchFeaturedProducts.pending,   (s) => { s.loading = true; })
      .addCase(fetchFeaturedProducts.fulfilled, (s, a) => { s.loading = false; s.featured = a.payload; })
      .addCase(fetchFeaturedProducts.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(fetchProduct.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProduct.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(fetchProduct.rejected,  (s, a) => { s.loading = false; s.error = a.payload; })

      .addCase(deleteProduct.fulfilled, (s, a) => {
        s.items = s.items.filter((p) => p._id !== a.payload);
      });
  }
});

export const { clearCurrentProduct, clearError } = productSlice.actions;
export default productSlice.reducer;
