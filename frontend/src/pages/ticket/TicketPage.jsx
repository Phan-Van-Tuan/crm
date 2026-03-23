import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchTickets, updateTicket, addTicket, deleteTicket } from '@/features/ticket/ticketSlice'
import { fetchContracts } from '@/features/contract/contractSlice'
import {
  Wrench,
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  MoreVertical,
  Cpu,
  Plus,
  Trash2,
  ChevronRight,
  User,
  ExternalLink
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useNavigate } from 'react-router-dom'

const STATUS_MAP = {
  OPEN: { label: 'Yêu cầu mới', cls: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: AlertCircle },
  PROGRESS: { label: 'Đang xử lý', cls: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock },
  RESOLVED: { label: 'Hoàn thành', cls: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20', icon: CheckCircle2 },
}

export default function TicketPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list, loading } = useSelector((s) => s.ticket)
  const { list: contracts } = useSelector((s) => s.contract)
  
  const [filter, setFilter] = useState('ALL')
  const [showAddModal, setShowAddModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    contract_id: '',
    machine_model: '',
    issue_desc: ''
  })

  useEffect(() => {
    dispatch(fetchTickets(filter === 'ALL' ? {} : { status: filter }))
  }, [dispatch, filter])

  useEffect(() => {
    if (contracts.length === 0) dispatch(fetchContracts())
  }, [dispatch, contracts.length])

  const handleStatusChange = (id, status) => {
    dispatch(updateTicket({ id, status }))
  }

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa ticket này?')) {
      dispatch(deleteTicket(id))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.contract_id || !form.issue_desc) return
    setSubmitting(true)
    await dispatch(addTicket(form))
    setSubmitting(false)
    setShowAddModal(false)
    setForm({ contract_id: '', machine_model: '', issue_desc: '' })
  }

  const stats = {
    OPEN: list.filter((t) => t.status === 'OPEN').length,
    PROGRESS: list.filter((t) => t.status === 'PROGRESS').length,
    RESOLVED: list.filter((t) => t.status === 'RESOLVED').length,
  }

  const selectedContract = contracts.find(c => c._id === form.contract_id)

  return (
    <div className="py-6 px-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Wrench className="w-6 h-6 text-primary" />
            Bảo hành & Kỹ thuật
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Quản lý sự cố, yêu cầu sửa chữa và bảo dưỡng định kỳ</p>
        </div>

        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Tạo Ticket mới
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] border-white/10 bg-card/95 backdrop-blur-xl">
            <DialogHeader>
              <DialogTitle>Mở yêu cầu kỹ thuật</DialogTitle>
              <DialogDescription>Ghi nhận sự cố hoặc yêu cầu bảo trì từ khách hàng.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label>Hợp đồng / Khách hàng</Label>
                <Select onValueChange={(val) => setForm({ ...form, contract_id: val })}>
                  <SelectTrigger className="bg-background/50 border-white/10">
                    <SelectValue placeholder="Chọn hợp đồng..." />
                  </SelectTrigger>
                  <SelectContent>
                    {contracts.map((c) => (
                      <SelectItem key={c._id} value={c._id}>
                        {c.contract_code} - {c.customer_id?.full_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Thiết bị (Model)</Label>
                <Select
                  disabled={!selectedContract}
                  onValueChange={(val) => setForm({ ...form, machine_model: val })}
                >
                  <SelectTrigger className="bg-background/50 border-white/10">
                    <SelectValue placeholder={selectedContract ? "Chọn máy móc..." : "Vui lòng chọn hợp đồng trước"} />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedContract?.machines?.map((m, idx) => (
                      <SelectItem key={idx} value={m.machine_model}>{m.machine_model}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Mô tả sự cố</Label>
                <Textarea
                  placeholder="Mô tả chi tiết tình trạng máy hoặc yêu cầu của khách..."
                  value={form.issue_desc}
                  onChange={(e) => setForm({ ...form, issue_desc: e.target.value })}
                  className="bg-background/50 border-white/10 min-h-[100px]"
                />
              </div>

              <DialogFooter>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? 'Đang khởi tạo...' : 'Xác nhận tạo Ticket'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[{ key: 'OPEN', label: 'Yêu cầu mới', color: 'rose', bg: 'rose-500/10' },
        { key: 'PROGRESS', label: 'Đang xử lý', color: 'amber', bg: 'amber-500/10' },
        { key: 'RESOLVED', label: 'Đã hoàn thành', color: 'emerald', bg: 'emerald-500/10' },
        ].map(({ key, label, color, bg }) => {
          const Icon = STATUS_MAP[key].icon
          const isActive = filter === key
          return (
            <Card
              key={key}
              className={cn(
                "cursor-pointer border-white/5 bg-card/40 backdrop-blur-sm transition-all hover:scale-[1.02]",
                isActive && `border-${color}-500/50 ring-1 ring-${color}-500/20`
              )}
              onClick={() => setFilter(isActive ? 'ALL' : key)}
            >
              <CardContent className="p-6 flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{label}</p>
                  <p className="text-3xl font-bold">{stats[key]}</p>
                </div>
                <div className={cn(`p-3 rounded-xl ${bg} text-${color}-500`)}>
                  {Icon && <Icon className="w-6 h-6" />}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-white/5">
              <TableHead className="w-[280px]">Thiết bị / Khách hàng</TableHead>
              <TableHead>Mô tả sự cố</TableHead>
              <TableHead className="w-[140px]">Ngày báo</TableHead>
              <TableHead className="w-[180px]">Trạng thái</TableHead>
              <TableHead className="w-[80px] text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && list.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">Đang tải dữ liệu...</TableCell></TableRow>
            ) : list.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-muted-foreground">Không có yêu cầu kỹ thuật nào.</TableCell></TableRow>
            ) : list.map((t) => (
              <TableRow key={t._id} className="border-white/5 hover:bg-white/5 transition-colors group">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-sm font-semibold truncate">{t.machine_model}</span>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <User className="w-3 h-3" />
                        <span 
                          onClick={() => t.contract_id?.customer_id && navigate(`/customers/${t.contract_id.customer_id._id}`)}
                          className="hover:text-primary cursor-pointer transition-colors"
                        >
                          {t.contract_id?.customer_id?.full_name || 'Hợp đồng vãng lai'}
                        </span>
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-2 max-w-sm">
                    {t.issue_desc}
                  </p>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {new Date(t.createdAt).toLocaleDateString('vi-VN')}
                </TableCell>
                <TableCell>
                  <Select value={t.status} onValueChange={(val) => handleStatusChange(t._id, val)}>
                    <SelectTrigger className={cn("h-8 text-[10px] font-semibold border-none shadow-none w-36 px-3", STATUS_MAP[t.status]?.cls)}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_MAP).map(([k, v]) => (
                        <SelectItem key={k} value={k} className="text-xs">{v.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-40 border-white/10 bg-card/95 backdrop-blur-xl">
                      <DropdownMenuItem className="text-xs cursor-pointer gap-2">
                        <ExternalLink className="w-3.5 h-3.5" /> Xem chi tiết
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-xs cursor-pointer gap-2 text-rose-500 focus:text-rose-500"
                        onClick={() => handleDelete(t._id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Xóa bản ghi
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

