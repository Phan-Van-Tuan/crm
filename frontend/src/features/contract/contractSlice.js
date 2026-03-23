import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import apiClient from '@/lib/apiClient'

export const fetchContracts = createAsyncThunk('contract/fetchAll', async (customerId, { rejectWithValue }) => {
  try {
    const params = customerId ? { customer_id: customerId } : {}
    const { data } = await apiClient.get('/contracts', { params })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Fetch failed')
  }
})

export const addContract = createAsyncThunk('contract/add', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post('/contracts', payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Create failed')
  }
})

export const updateContract = createAsyncThunk('contract/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.patch(`/contracts/${id}`, payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed')
  }
})

export const deleteContract = createAsyncThunk('contract/delete', async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/contracts/${id}`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Delete failed')
  }
})

const contractSlice = createSlice({
  name: 'contract',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchContracts.pending, (state) => { state.loading = true })
      .addCase(fetchContracts.fulfilled, (state, { payload }) => {
        state.loading = false
        state.list = payload.data
      })
      .addCase(fetchContracts.rejected, (state, { payload }) => {
        state.loading = false
        state.error = payload
      })
      .addCase(addContract.fulfilled, (state, { payload }) => {
        state.list.unshift(payload.data)
      })
      .addCase(updateContract.fulfilled, (state, { payload }) => {
        const idx = state.list.findIndex((c) => c._id === payload.data._id)
        if (idx !== -1) state.list[idx] = payload.data
      })
      .addCase(deleteContract.fulfilled, (state, { payload }) => {
        state.list = state.list.filter((c) => c._id !== payload)
      })
  },
})


export default contractSlice.reducer
