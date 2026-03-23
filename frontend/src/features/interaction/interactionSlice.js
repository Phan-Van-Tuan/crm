import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import apiClient from '@/lib/apiClient'

export const fetchInteractions = createAsyncThunk('interaction/fetchAll', async (params, { rejectWithValue }) => {
  try {
    const queryParams = typeof params === 'string' ? { customer_id: params } : (params || {})
    const { data } = await apiClient.get('/interactions', { params: queryParams })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Fetch failed')
  }
})

export const addInteraction = createAsyncThunk('interaction/add', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post('/interactions', payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Create failed')
  }
})

export const updateInteraction = createAsyncThunk('interaction/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.patch(`/interactions/${id}`, payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed')
  }
})

export const deleteInteraction = createAsyncThunk('interaction/delete', async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/interactions/${id}`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Delete failed')
  }
})

const interactionSlice = createSlice({
  name: 'interaction',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchInteractions.pending, (state) => { state.loading = true })
      .addCase(fetchInteractions.fulfilled, (state, { payload }) => {
        state.loading = false
        state.list = payload.data
      })
      .addCase(fetchInteractions.rejected, (state, { payload }) => {
        state.loading = false
        state.error = payload
      })
      .addCase(addInteraction.fulfilled, (state, { payload }) => {
        state.list.unshift(payload.data)
      })
      .addCase(updateInteraction.fulfilled, (state, { payload }) => {
        const index = state.list.findIndex(i => i._id === payload.data._id)
        if (index !== -1) {
          state.list[index] = payload.data
        }
      })
      .addCase(deleteInteraction.fulfilled, (state, { payload }) => {
        state.list = state.list.filter(i => i._id !== payload)
      })
  },
})

export default interactionSlice.reducer
