import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '@/components/ProtectedRoute'
import MainLayout from '@/layouts/MainLayout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ReportPage from '@/pages/report/ReportPage'
import CustomerListPage from '@/pages/customer/CustomerListPage'
import CustomerDetailPage from '@/pages/customer/CustomerDetailPage'
import InteractionPage from '@/pages/interaction/InteractionPage'
import ContractPage from '@/pages/contract/ContractPage'
import TicketPage from '@/pages/ticket/TicketPage'
import { Toaster } from 'sonner'

export default function App() {
  return (
    <>
      <Toaster position="top-right" richColors theme="dark" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/reports" element={<ReportPage />} />
            <Route path="/customers" element={<CustomerListPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/interactions" element={<InteractionPage />} />
            <Route path="/contracts" element={<ContractPage />} />
            <Route path="/tickets" element={<TicketPage />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
