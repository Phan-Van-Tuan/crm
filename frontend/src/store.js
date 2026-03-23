import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/features/auth/authSlice'
import customerReducer from '@/features/customer/customerSlice'
import interactionReducer from '@/features/interaction/interactionSlice'
import contractReducer from '@/features/contract/contractSlice'
import ticketReducer from '@/features/ticket/ticketSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    customer: customerReducer,
    interaction: interactionReducer,
    contract: contractReducer,
    ticket: ticketReducer,
  },
})

