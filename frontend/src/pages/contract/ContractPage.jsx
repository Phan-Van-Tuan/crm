import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchContracts, addContract, deleteContract } from '@/features/contract/contractSlice'
import { fetchCustomers } from '@/features/customer/customerSlice'
import {
  Plus,
  FileText,
  Calendar,
  User,
  Settings,
  Printer,
  Trash2,
  Box,
  MoreVertical,
  ChevronRight,
  Search,
  CheckCircle2,
  Clock,
  ShieldCheck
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useNavigate } from 'react-router-dom'

export default function ContractPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { list, loading } = useSelector((s) => s.contract)
  const { list: customers } = useSelector((s) => s.customer)
  const [showAddModal, setShowAddModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [form, setForm] = useState({
    customer_id: '', contract_code: '', started_date: new Date().toISOString().split('T')[0],
  })
  const [machines, setMachines] = useState([{ machine_model: '', warranty_months: 12 }])

  useEffect(() => {
    dispatch(fetchContracts())
  }, [dispatch])

  useEffect(() => {
    if (customers.length === 0) dispatch(fetchCustomers())
  }, [dispatch, customers.length])

  const handleMachineChange = (i, field, val) => {
    const m = [...machines]
    m[i][field] = val
    setMachines(m)
  }
  const addMachine = () => setMachines([...machines, { machine_model: '', warranty_months: 12 }])
  const removeMachine = (i) => setMachines(machines.filter((_, idx) => idx !== i))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.customer_id || !form.contract_code) return
    setSubmitting(true)
    await dispatch(addContract({ ...form, machines }))
    setSubmitting(false)
    setShowAddModal(false)
    setForm({ customer_id: '', contract_code: '', started_date: new Date().toISOString().split('T')[0] })
    setMachines([{ machine_model: '', warranty_months: 12 }])
  }

  const handleDelete = async (id) => {
    if (window.confirm('Xóa hợp đồng sẽ xóa toàn bộ lịch sử bảo trì liên quan. Bạn chắc chắn chứ?')) {
      dispatch(deleteContract(id))
    }
  }

  const filteredContracts = list.filter(c => 
    c.contract_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.customer_id?.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const stats = {
    total: list.length,
    active: list.length, // Placeholder for actual logic if status exists
    expiring: list.filter(c => {
      const start = new Date(c.started_date)
      const now = new Date()
      // dummy logic for "expiring": more than 11 months old
      return (now - start) > (11 * 30 * 24 * 60 * 60 * 1000)
    }).length
  }

  return (
    <div className="py-6 px-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-primary" />
            Quản lý Hợp đồng
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Danh sách hợp đồng kinh tế và cấu hình thiết bị bảo trì</p>
        </div>

        <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" /> Ký kết hợp đồng
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] border-white/10 bg-card/95 backdrop-blur-xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Tạo hợp đồng kinh tế mới</DialogTitle>
              <DialogDescription>Liên kết khách hàng và định cấu hình các máy móc được bảo hành.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Khách hàng đối tác</Label>
                  <Select onValueChange={(val) => setForm({ ...form, customer_id: val })}>
                    <SelectTrigger className="bg-background/50 border-white/10">
                      <SelectValue placeholder="Chọn khách hàng..." />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((c) => (
                        <SelectItem key={c._id} value={c._id}>{c.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Số/Mã hợp đồng</Label>
                  <Input
                    placeholder="VD: HD-2026-001"
                    value={form.contract_code}
                    onChange={(e) => setForm({ ...form, contract_code: e.target.value })}
                    className="bg-background/50 border-white/10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Ngày ký kết / Hiệu lực</Label>
                <Input
                  type="date"
                  value={form.started_date}
                  onChange={(e) => setForm({ ...form, started_date: e.target.value })}
                  className="bg-background/50 border-white/10"
                />
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="flex items-center gap-2 text-primary font-semibold">
                    <Box className="w-4 h-4" /> Danh mục thiết bị cung cấp
                  </Label>
                  <Button type="button" variant="outline" size="sm" onClick={addMachine} className="h-7 text-[10px] px-2 border-primary/20 hover:bg-primary/5">
                    + THÊM MÁY
                  </Button>
                </div>
                <Separator className="bg-white/5" />
                <div className="space-y-4 max-h-[200px] overflow-auto pr-2">
                  {machines.map((m, i) => (
                    <div key={i} className="flex gap-3 items-end group bg-white/5 p-3 rounded-lg border border-white/5">
                      <div className="flex-1 space-y-1">
                        <Label className="text-[10px] uppercase text-muted-foreground ml-1 font-bold">Model / Tên máy</Label>
                        <Input
                          placeholder="VD: Canon IR C3226..."
                          value={m.machine_model}
                          onChange={(e) => handleMachineChange(i, 'machine_model', e.target.value)}
                          className="bg-background/50 border-white/10 h-9 text-sm"
                        />
                      </div>
                      <div className="w-28 space-y-1">
                        <Label className="text-[10px] uppercase text-muted-foreground ml-1 font-bold">BH (Tháng)</Label>
                        <Input
                          type="number"
                          value={m.warranty_months}
                          onChange={(e) => handleMachineChange(i, 'warranty_months', e.target.value)}
                          className="bg-background/50 border-white/10 h-9 text-sm text-center"
                        />
                      </div>
                      {machines.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeMachine(i)} className="h-9 w-9 text-muted-foreground hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <DialogFooter>
                <Button type="submit" className="w-full h-11" disabled={submitting}>
                  {submitting ? 'Đang hoàn tất...' : 'Hoàn tất & Lưu hợp đồng'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Tổng số hợp đồng', value: stats.total, icon: FileText, color: 'text-primary', bg: 'bg-primary/10' },
          { label: 'Đang hiệu lực', value: stats.active, icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
          { label: 'Sắp hết hạn', value: stats.expiring, icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' },
        ].map((item, i) => (
          <Card key={i} className="border-white/5 bg-card/40 backdrop-blur-sm overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">{item.label}</p>
                  <p className="text-3xl font-bold">{item.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${item.bg}`}>
                  <item.icon className={cn("w-6 h-6", item.color)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-card/30 backdrop-blur-sm rounded-xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Tìm theo mã HD hoặc khách hàng..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white/5 border-white/5 h-9 text-sm"
            />
          </div>
        </div>
        <Table>
          <TableHeader className="bg-muted/10">
            <TableRow className="hover:bg-transparent border-white/5">
              <TableHead className="w-48">Mã Hợp đồng</TableHead>
              <TableHead>Khách hàng đối tác</TableHead>
              <TableHead className="w-36 text-center">Ngày ký</TableHead>
              <TableHead className="w-36 text-center">Thiết bị</TableHead>
              <TableHead className="w-20 text-right"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && list.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">Đang tải danh sách...</TableCell></TableRow>
            ) : filteredContracts.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-48 text-center text-muted-foreground">Không tìm thấy hợp đồng nào.</TableCell></TableRow>
            ) : filteredContracts.map((c) => (
              <TableRow key={c._id} className="border-white/5 hover:bg-white/5 transition-colors group">
                <TableCell className="font-mono text-xs font-bold text-primary">{c.contract_code}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-muted-foreground" />
                    <span 
                      onClick={() => c.customer_id && navigate(`/customers/${c.customer_id._id}`)}
                      className="text-sm font-medium hover:text-primary cursor-pointer transition-colors"
                    >
                      {c.customer_id?.full_name || 'N/A'}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground text-center font-medium">
                  {new Date(c.started_date).toLocaleDateString('vi-VN')}
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="text-[10px] font-bold border-white/10 bg-white/5 px-2">
                    {c.machines?.length || 0} Model
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground opacity-20 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48 border-white/10 bg-card/95 backdrop-blur-xl">
                      <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer">
                        <Printer className="w-3.5 h-3.5" /> In bản thảo hợp đồng
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-xs gap-2 py-2 cursor-pointer">
                        <Settings className="w-3.5 h-3.5" /> Cấu hình thiết bị
                      </DropdownMenuItem>
                      <Separator className="bg-white/5 my-1" />
                      <DropdownMenuItem 
                        className="text-xs gap-2 py-2 cursor-pointer text-rose-500 focus:text-rose-500"
                        onClick={() => handleDelete(c._id)}
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Xóa hợp đồng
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

