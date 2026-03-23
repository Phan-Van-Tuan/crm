import { useEffect, useState } from 'react'
import apiClient from '@/lib/apiClient'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from "@/components/ui/card"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { Users, FileText, Wrench, TrendingUp, RefreshCw } from 'lucide-react'
import { Skeleton } from "@/components/ui/skeleton"

export default function ReportPage() {
  const [stats, setStats] = useState(null)
  const [growth, setGrowth] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchData = async () => {
    setLoading(true)
    try {
      const [statsRes, growthRes] = await Promise.all([
        apiClient.get('/reports/stats'),
        apiClient.get('/reports/growth')
      ])
      setStats(statsRes.data.data)
      
      const processedGrowth = processGrowthData(growthRes.data.data)
      setGrowth(processedGrowth)
    } catch (err) {
      console.error('Failed to fetch report data', err)
    } finally {
      setLoading(false)
    }
  }

  const processGrowthData = (data) => {
    const months = []
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({
        name: `T${d.getMonth() + 1}/${d.getFullYear().toString().slice(-2)}`,
        month: d.getMonth() + 1,
        year: d.getFullYear(),
        leads: 0,
        customers: 0
      })
    }

    data.forEach(item => {
      const found = months.find(m => m.month === item._id.month && m.year === item._id.year)
      if (found) {
        if (item._id.stage === 'LEAD') found.leads = item.count
        else found.customers = item.count
      }
    })

    return months
  }

  useEffect(() => {
    fetchData()
  }, [])

  if (loading && !stats) {
    return (
      <div className="py-6 px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full bg-white/5" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Skeleton className="h-[450px] w-full bg-white/5" />
          <Skeleton className="h-[450px] w-full bg-white/5" />
        </div>
      </div>
    )
  }

  const kpis = [
    { label: 'Tổng Khách hàng', value: stats?.totalCustomers || 0, icon: Users, color: 'text-primary', bg: 'bg-primary/10' },
    { label: 'Leads Tiềm năng', value: stats?.totalLeads || 0, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-500/10' },
    { label: 'Hợp đồng hiệu lực', value: stats?.activeContracts || 0, icon: FileText, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'Sự cố đang xử lý', value: stats?.openTickets || 0, icon: Wrench, color: 'text-rose-500', bg: 'bg-rose-500/10' },
  ]

  return (
    <div className="py-6 px-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Báo cáo & Thống kê</h1>
          <p className="text-muted-foreground text-sm">Phân tích dữ liệu kinh doanh và hiệu suất vận hành.</p>
        </div>
        <button
          onClick={fetchData}
          className="p-2 hover:bg-white/5 rounded-full transition-colors text-muted-foreground hover:text-primary"
          title="Làm mới dữ liệu"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi, i) => (
          <Card key={i} className="border-white/5 bg-card/40 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{kpi.label}</p>
                  <p className="text-3xl font-bold">{kpi.value.toLocaleString()}</p>
                </div>
                <div className={`p-3 rounded-xl ${kpi.bg}`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-white/5 bg-card/40 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Tăng trưởng CRM</CardTitle>
            <CardDescription>Số lượng Leads và Khách hàng mới trong 6 tháng</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growth}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCustomers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#52525b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '12px' }}
                  cursor={{ stroke: '#ffffff10', strokeWidth: 1 }}
                />
                <Area 
                  type="monotone" 
                  dataKey="leads" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorLeads)" 
                  name="Leads mới" 
                />
                <Area 
                  type="monotone" 
                  dataKey="customers" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorCustomers)" 
                  name="Khách hàng mới" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-white/5 bg-card/40 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>Cơ cấu khách hàng</CardTitle>
            <CardDescription>Phân bổ số lượng theo từng giai đoạn</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#52525b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#52525b" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                  cursor={{fill: '#ffffff05'}}
                />
                <Bar dataKey="customers" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Khách hàng" />
                <Bar dataKey="leads" fill="#52525b" radius={[4, 4, 0, 0]} name="Leads" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

