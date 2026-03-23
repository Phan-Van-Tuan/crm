import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Users,
  Calendar,
  Clock,
  MapPin,
  ChevronRight,
  TrendingUp,
  UserCheck,
  UserPlus,
  RefreshCw
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import apiClient from '@/lib/apiClient'
import { Skeleton } from "@/components/ui/skeleton"

export default function DashboardPage() {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalLeads: 0,
    activeContracts: 0,
    openTickets: 0
  })
  const [upcoming, setUpcoming] = useState([])
  const [recentInteractions, setRecentInteractions] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      // Fetch stats
      const { data: statsData } = await apiClient.get('/reports/stats')
      setStats(statsData.data)

      // Fetch upcoming appointments
      const { data: upcomingData } = await apiClient.get('/interactions', {
        params: {
          status: 'PENDING',
          sort: 'interaction_time',
          limit: 5
        }
      })
      setUpcoming(upcomingData.data)

      // Fetch recent interactions
      const { data: recentData } = await apiClient.get('/interactions', {
        params: {
          status: 'COMPLETED',
          sort: '-interaction_time',
          limit: 5
        }
      })
      setRecentInteractions(recentData.data)
    } catch (err) {
      console.error('Failed to fetch dashboard data', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A'
    const date = new Date(dateStr)
    return date.toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getFullAddress = (c) => {
    if (!c) return 'N/A'
    const parts = [
      c.street_address,
      c.ward_id?.name,
      c.province_id?.name
    ].filter(Boolean)
    return parts.join(', ') || 'Chưa cập nhật địa chỉ'
  }

  if (loading && upcoming.length === 0 && recentInteractions.length === 0) {
    return (
      <div className="py-6 px-8 space-y-8">
        <Skeleton className="h-24 w-full bg-white/5" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[400px] w-full bg-white/5" />
          <Skeleton className="h-[400px] w-full bg-white/5" />
        </div>
      </div>
    )
  }

  return (
    <div className="py-6 px-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Tổng quan hệ thống</h1>
          <p className="text-muted-foreground text-sm">Chào mừng bạn quay trở lại. Bạn có {upcoming.length} lịch hẹn sắp tới.</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-primary"
          title="Làm mới dữ liệu"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Khách hàng', value: stats.totalCustomers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: 'Tiềm năng', value: stats.totalLeads, icon: UserPlus, color: 'text-purple-500', bg: 'bg-purple-500/10' },
          { label: 'Hợp đồng', value: stats.activeContracts, icon: UserCheck, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Hỗ trợ', value: stats.openTickets, icon: TrendingUp, color: 'text-orange-500', bg: 'bg-orange-500/10' },
        ].map((stat, i) => (
          <Card key={i} className="border-white/5 bg-card/40 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                  <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
                </div>
                <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                  <stat.icon className="w-5 h-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Appointments */}
        <Card className="border-white/5 bg-card/40 backdrop-blur-sm overflow-hidden flex flex-col">
          <CardHeader className="pb-4 border-b border-white/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-lg">Lịch hẹn sắp tới</CardTitle>
                  <CardDescription>Các lịch hẹn đã được lên lịch</CardDescription>
                </div>
              </div>
              <button
                onClick={() => navigate('/interaction')}
                className="text-xs text-primary hover:underline font-medium"
              >
                Xem tất cả
              </button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            <div className="divide-y divide-white/5">
              {upcoming.length > 0 ? (
                upcoming.map((item) => {
                  const c = item.customer_id || {}
                  return (
                    <div
                      key={item._id}
                      onClick={() => navigate(`/customers/${c._id}`)}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 cursor-pointer transition-all group"
                    >
                      <Avatar className="h-10 w-10 border border-white/10 shrink-0">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.full_name}`} />
                        <AvatarFallback>{c.full_name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                            {c.full_name}
                          </p>
                          <Badge variant="secondary" className="text-[10px] h-5 py-0 bg-primary/10 text-primary border-none whitespace-nowrap">
                            {formatDate(item.interaction_time)}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <p className="text-[11px] text-slate-200 font-medium truncate">
                            {item.title || item.contact_method || 'Không có tiêu đề'}
                          </p>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-1 italic">
                          {item.content || 'Không có ghi chú'}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  )
                })
              ) : (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 opacity-20">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-muted-foreground italic">Không có lịch hẹn nào sắp tới.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity (Interactions) */}
        <Card className="border-white/5 bg-card/40 backdrop-blur-sm overflow-hidden flex flex-col">
          <CardHeader className="pb-4 border-b border-white/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle className="text-lg">Hoạt động gần đây</CardTitle>
                  <CardDescription>Các tương tác vừa thực hiện</CardDescription>
                </div>
              </div>
              <button
                onClick={() => navigate('/interaction')}
                className="text-xs text-emerald-500 hover:underline font-medium"
              >
                Nhật ký
              </button>
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto p-0">
            <div className="divide-y divide-white/5">
              {recentInteractions.length > 0 ? (
                recentInteractions.map((item) => {
                  const c = item.customer_id || {}
                  return (
                    <div
                      key={item._id}
                      onClick={() => navigate(`/customers/${c._id}`)}
                      className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 cursor-pointer transition-all group"
                    >
                      <Avatar className="h-9 w-9 border border-white/10 shrink-0">
                        <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.full_name}`} />
                        <AvatarFallback>{c.full_name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium truncate group-hover:text-emerald-500 transition-colors">
                            {c.full_name}
                          </p>
                          <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                            {formatDate(item.interaction_time)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge variant="outline" className="text-[9px] h-4 py-0 border-white/10 text-muted-foreground">
                            {item.contact_method}
                          </Badge>
                          <p className="text-[11px] text-muted-foreground truncate italic">
                            {item.content || 'Hoàn thành tương tác'}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  )
                })
              ) : (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-3 opacity-20">
                    <Clock className="w-6 h-6" />
                  </div>
                  <p className="text-sm text-muted-foreground italic">Chưa có hoạt động nào được ghi nhận.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
