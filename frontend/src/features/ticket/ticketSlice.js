import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import apiClient from '@/lib/apiClient'

export const fetchTickets = createAsyncThunk('ticket/fetchAll', async (params = {}, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.get('/tickets', { params })
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Fetch failed')
  }
})

export const addTicket = createAsyncThunk('ticket/add', async (payload, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.post('/tickets', payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Create failed')
  }
})

export const updateTicket = createAsyncThunk('ticket/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const { data } = await apiClient.patch(`/tickets/${id}`, payload)
    return data
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Update failed')
  }
})

export const deleteTicket = createAsyncThunk('ticket/delete', async (id, { rejectWithValue }) => {
  try {
    await apiClient.delete(`/tickets/${id}`)
    return id
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Delete failed')
  }
})

const ticketSlice = createSlice({
  name: 'ticket',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTickets.pending, (state) => { state.loading = true })
      .addCase(fetchTickets.fulfilled, (state, { payload }) => {
        state.loading = false
        state.list = payload.data
      })
      .addCase(fetchTickets.rejected, (state, { payload }) => {
        state.loading = false
        state.error = payload
      })
      .addCase(addTicket.fulfilled, (state, { payload }) => {
        state.list.unshift(payload.data)
      })
      .addCase(updateTicket.fulfilled, (state, { payload }) => {
        const idx = state.list.findIndex((t) => t._id === payload.data._id)
        if (idx !== -1) state.list[idx] = payload.data
      })
      .addCase(deleteTicket.fulfilled, (state, { payload }) => {
        state.list = state.list.filter((t) => t._id !== payload)
      })
  },
})


export default ticketSlice.reducer
