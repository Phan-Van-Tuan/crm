import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import apiClient from '@/lib/apiClient'

export const fetchCustomers = createAsyncThunk('customer/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get('/customers', { params })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Fetch failed')
  }
})

export const fetchCustomerById = createAsyncThunk('customer/fetchById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get(`/customers/${id}`)
    return data.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Fetch failed')
  }
})

export const createCustomer = createAsyncThunk('customer/create', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post('/customers', payload)
    return data.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Create failed')
  }
})

export const updateCustomer = createAsyncThunk('customer/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.patch(`/customers/${id}`, payload)
    return data.data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed')
  }
})

export const deleteCustomer = createAsyncThunk('customer/delete', async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/customers/${id}`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Delete failed')
  }
})

export const importCustomers = createAsyncThunk('customer/import', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post('/customers/import', payload)
    return data
  } catch (err) {
    if (err.response?.status === 207) {
       // Return partial success so the UI can display warning
       return err.response.data;
    }
    return rejectWithValue(err.response?.data?.message || 'Import failed')
  }
})

export const deleteAbandonedCustomers = createAsyncThunk('customer/deleteAbandoned', async (_, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.delete('/customers/bulk/abandoned')
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Bulk delete failed')
  }
})

const customerSlice = createSlice({
  name: 'customer',
  initialState: {
    list: [],
    currentCustomer: null,
    total: 0,
    page: 1,
    limit: 20,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCustomers.pending, (state) => { state.loading = true })
      .addCase(fetchCustomers.fulfilled, (state, { payload }) => {
        state.loading = false
        state.list = payload.data
        state.total = payload.total
        state.page = payload.page
        state.limit = payload.limit
      })
      .addCase(fetchCustomers.rejected, (state, { payload }) => {
        state.loading = false
        state.error = payload
      })
      .addCase(fetchCustomerById.pending, (state) => { 
        state.loading = true 
        state.currentCustomer = null
      })
      .addCase(fetchCustomerById.fulfilled, (state, { payload }) => {
        state.loading = false
        state.currentCustomer = payload
      })
      .addCase(createCustomer.fulfilled, (state, { payload }) => {
        state.list.unshift(payload)
        state.total += 1
      })
      .addCase(updateCustomer.fulfilled, (state, { payload }) => {
        const index = state.list.findIndex(c => c._id === payload._id)
        if (index !== -1) state.list[index] = payload
      })
      .addCase(deleteCustomer.fulfilled, (state, { payload }) => {
        state.list = state.list.filter(c => c._id !== payload)
        state.total -= 1
      })
      .addCase(deleteAbandonedCustomers.fulfilled, (state, { payload }) => {
        // Option 1: Filter locally
        const initialCount = state.list.length
        state.list = state.list.filter(c => c.status !== 'BO')
        const actualDeletedLocally = initialCount - state.list.length
        state.total -= actualDeletedLocally
        // Note: The backend might have deleted more than what's in the current view/page
      })
      .addCase(importCustomers.fulfilled, (state, { payload }) => {
        // We do not append everything directly since pagination handles the view.
        // The total will be updated later when fetchCustomers is called again anyway, 
        // or we could optimistically do state.total += payload.data.length.
        // It's safer to just let the component refetch the list.
      })
  },
})

export default customerSlice.reducer
