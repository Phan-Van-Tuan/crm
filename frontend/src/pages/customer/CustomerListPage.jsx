import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  deleteAbandonedCustomers,
  importCustomers
} from '@/features/customer/customerSlice'
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  UserPlus,
  Mail,
  Phone,
  ChevronRight,
  Calendar,
  Layers,
  Edit,
  Trash,
  MapPin,
  RotateCcw,
  Download,
  Upload
} from 'lucide-react'
import * as XLSX from 'xlsx'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { toast } from 'sonner'
import { CopyableText } from '@/components/ui/copyable-text'
import CustomerForm from './CustomerForm'
import AddressSelector from '@/components/customer/AddressSelector'

const STATUS_MAP = {
  NEW: { label: 'Mới', color: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  POTENTIAL: { label: 'Tiềm năng', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  MARKETING: { label: 'Đang tiếp thị', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  SENT_DOC: { label: 'Gửi tài liệu', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  SUCCESS: { label: 'Thành công', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  BO: { label: 'Từ bỏ', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  OLD: { label: 'Khách cũ', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
}

const LIFECYCLE_STAGES = [
  { value: 'LEAD', label: 'Lead' },
  { value: 'CUSTOMER', label: 'Customer' },
]

export default function CustomerListPage() {
  const fileInputRef = useRef(null)
  const dispatch = useDispatch()
  const { list, total, page, loading } = useSelector((s) => s.customer)

  const [filters, setFilters] = useState({
    search: '',
    status: 'ALL',
    lifecycle_stage: 'ALL',
    province_id: '',
    ward_id: '',
    next_appointment_from: '',
    next_appointment_to: '',
    sort: '-createdAt',
    page: 1,
    limit: 10
  })

  const [advFilters, setAdvFilters] = useState({
    status: 'ALL',
    lifecycle_stage: 'ALL',
    province_id: '',
    ward_id: '',
  })

  const [modal, setModal] = useState({ open: false, type: 'ADD', data: null })
  const [advModalOpen, setAdvModalOpen] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const params = {
      page: filters.page,
      limit: filters.limit,
      search: filters.search,
      status: filters.status === 'ALL' ? undefined : filters.status,
      lifecycle_stage: filters.lifecycle_stage === 'ALL' ? undefined : filters.lifecycle_stage,
      province_id: filters.province_id || undefined,
      ward_id: filters.ward_id || undefined,
      'next_appointment.date[gte]': filters.next_appointment_from ? new Date(filters.next_appointment_from).toISOString() : undefined,
      'next_appointment.date[lte]': filters.next_appointment_to ? new Date(filters.next_appointment_to + 'T23:59:59.999Z').toISOString() : undefined,
      sort: filters.sort,
    }
    dispatch(fetchCustomers(params))
  }, [dispatch, filters])

  const handleExport = async () => {
    try {
      setActionLoading(true)
      // Fetch data for export based on current filters but without limit (or max limit like 10000)
      const params = {
        limit: 10000,
        search: filters.search,
        status: filters.status === 'ALL' ? undefined : filters.status,
        lifecycle_stage: filters.lifecycle_stage === 'ALL' ? undefined : filters.lifecycle_stage,
        province_id: filters.province_id || undefined,
        ward_id: filters.ward_id || undefined,
        'next_appointment.date[gte]': filters.next_appointment_from ? new Date(filters.next_appointment_from).toISOString() : undefined,
        'next_appointment.date[lte]': filters.next_appointment_to ? new Date(filters.next_appointment_to + 'T23:59:59.999Z').toISOString() : undefined,
        sort: filters.sort,
      }
      
      // Since fetchCustomers updates the redux state, we might just want to use apiClient directly to not mess with pagination state.
      // But for simplicity, let's just make a fetch call here using the raw api client.
      const apiClient = (await import('@/lib/apiClient')).default;
      const { data: response } = await apiClient.get('/customers', { params });
      
      const exportData = response.data.map(c => ({
        'Họ và tên': c.full_name,
        'Số điện thoại': c.phone,
        'Email': c.email || '',
        'Trạng thái': STATUS_MAP[c.status]?.label || c.status,
        'Giai đoạn': c.lifecycle_stage,
        'Tỉnh/Thành phố': c.province_id?.name || '',
        'Quận/Huyện': c.ward_id?.name || '',
        'Ngày hẹn tiếp theo': c.next_appointment?.date ? new Date(c.next_appointment.date).toLocaleDateString('vi-VN') : '',
        'Ghi chú': c.note || '',
        'Nguồn': c.source || '',
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "KhachHang")
      
      XLSX.writeFile(workbook, `Danh_Sach_Khach_Hang_${new Date().toISOString().slice(0,10)}.xlsx`)
      toast.success('Xuất file thành công')
    } catch (err) {
      console.error(err)
      toast.error('Lỗi khi xuất file')
    } finally {
      setActionLoading(false)
    }
  }

  const handleImport = (e) => {
    const file = e.target.files[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (evt) => {
      try {
        setActionLoading(true)
        const bstr = evt.target.result
        const workbook = XLSX.read(bstr, { type: 'binary' })
        const wsname = workbook.SheetNames[0]
        const ws = workbook.Sheets[wsname]
        const data = XLSX.utils.sheet_to_json(ws)
        
        // Map excel columns to database fields
        const mappedData = data.map(row => ({
          full_name: row['Họ và tên'] || row['full_name'],
          phone: String(row['Số điện thoại'] || row['phone'] || ''),
          email: row['Email'] || row['email'],
          status: Object.keys(STATUS_MAP).find(k => STATUS_MAP[k].label === row['Trạng thái']) || 'NEW',
          lifecycle_stage: row['Giai đoạn'] === 'Customer' ? 'CUSTOMER' : 'LEAD',
          note: row['Ghi chú'] || row['note'],
          source: row['Nguồn'] || row['source'] || 'SYSTEM'
        })).filter(c => c.full_name && c.phone) // Require basic fields

        if (mappedData.length === 0) {
          toast.error('Không tìm thấy dữ liệu hợp lệ trong file')
          return
        }

        const resultAction = await dispatch(importCustomers(mappedData))
        
        // Let's refetch customers now
        dispatch(fetchCustomers({
          page: filters.page,
          limit: filters.limit,
          search: filters.search,
          status: filters.status === 'ALL' ? undefined : filters.status,
          sort: filters.sort
        }))

        if (importCustomers.fulfilled.match(resultAction)) {
           if (resultAction.payload?.details?.length > 0) {
              toast.success(resultAction.payload.message)
           } else {
              toast.success(resultAction.payload.message || 'Nhập file thành công')
           }
        } else if (importCustomers.rejected.match(resultAction)) {
           if (resultAction.payload?.details) {
              // it's partial success 207 mapped to rejected if not handled in thunk properly, 
              // but we mapped 207 to fulfilled/payload in thunk! wait, 207 is not an error in axios, 
              // it is still in the standard try/catch logic because axios throws for status >= 300 only.
           }
           toast.error(resultAction.payload || 'Nhập file thất bại')
        }

      } catch (err) {
        console.error(err)
        toast.error('File không đúng định dạng')
      } finally {
        setActionLoading(false)
        if (fileInputRef.current) fileInputRef.current.value = null; // Clear input
      }
    }
    reader.readAsBinaryString(file)
  }

  const openAdvFilters = () => {
    setAdvFilters({
      status: filters.status,
      lifecycle_stage: filters.lifecycle_stage,
      province_id: filters.province_id,
      ward_id: filters.ward_id,
    })
    setAdvModalOpen(true)
  }

  const applyAdvFilters = () => {
    setFilters(p => ({
      ...p,
      ...advFilters,
      page: 1
    }))
    setAdvModalOpen(false)
  }

  const handlePageChange = (newPage) => {
    setFilters(prev => ({ ...prev, page: newPage }))
  }

  const resetFilters = () => {
    setFilters({
      search: '',
      status: 'ALL',
      lifecycle_stage: 'ALL',
      province_id: '',
      ward_id: '',
      next_appointment_from: '',
      next_appointment_to: '',
      sort: '-createdAt',
      page: 1,
      limit: 10
    })
  }

  const handleCRUD = async (data) => {
    setActionLoading(true)
    try {
      if (modal.type === 'ADD') {
        await dispatch(createCustomer(data)).unwrap()
        toast.success('Thêm khách hàng thành công')
      } else {
        await dispatch(updateCustomer({ id: modal.data._id, ...data })).unwrap()
        toast.success('Cập nhật khách hàng thành công')
      }
      setModal({ open: false, type: 'ADD', data: null })
    } catch (err) {
      toast.error(err || 'Thao tác thất bại')
    } finally {
      setActionLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Bạn có chắc chắn muốn xóa khách hàng này?')) return
    try {
      await dispatch(deleteCustomer(id)).unwrap()
      toast.success('Xóa khách hàng thành công')
    } catch (err) {
      toast.error(err || 'Xóa thất bại')
    }
  }

  const handleBulkDeleteAbandoned = async () => {
    if (!confirm('Bạn có chắc chắn muốn xóa TẤT CẢ khách hàng có trạng thái "Từ bỏ"? Thao tác này không thể hoàn tác.')) return
    try {
      setActionLoading(true)
      const res = await dispatch(deleteAbandonedCustomers()).unwrap()
      toast.success(res.message || 'Xóa thành công')
      // Refresh the list to be sure
      dispatch(fetchCustomers({
        page: filters.page,
        limit: filters.limit,
        search: filters.search,
        status: filters.status === 'ALL' ? undefined : filters.status,
        lifecycle_stage: filters.lifecycle_stage === 'ALL' ? undefined : filters.lifecycle_stage,
        sort: filters.sort
      }))
    } catch (err) {
      toast.error(err || 'Xóa hàng loạt thất bại')
    } finally {
      setActionLoading(false)
    }
  }

  const totalPages = Math.ceil(total / filters.limit)

  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (page <= 3) {
        pages.push(1, 2, 3, 4, '...', totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, '...', page - 1, page, page + 1, '...', totalPages);
      }
    }
    return pages;
  }

  return (
    <div className="py-6 px-8 space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quản lý Khách hàng</h1>
          <p className="text-muted-foreground text-sm mt-1">Tổng cộng {total} khách hàng trong hệ thống</p>
        </div>

        <div className="flex items-center gap-2">
          {(filters.search || filters.status !== 'ALL' || filters.lifecycle_stage !== 'ALL' || filters.province_id || filters.next_appointment_from || filters.next_appointment_to) && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground hover:text-foreground gap-1.5"
              onClick={resetFilters}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </Button>
          )}
          <Button variant="outline" className="gap-2 border-white/5 bg-card/40" onClick={openAdvFilters}>
            <Filter className="w-4 h-4" /> Lọc nâng cao {(filters.status !== 'ALL' || filters.lifecycle_stage !== 'ALL' || filters.province_id) && <Badge className="ml-1 w-2 h-2 p-0 rounded-full bg-primary" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2 border-white/5 bg-card/40" disabled={actionLoading}>
                Hành động thêm <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-2">
                <Upload className="w-4 h-4" /> Nhập Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExport} className="gap-2">
                <Download className="w-4 h-4" /> Xuất Excel
              </DropdownMenuItem>
              <div className="h-px bg-white/5 my-1" />
              <DropdownMenuItem 
                onClick={handleBulkDeleteAbandoned} 
                className="gap-2 text-red-400 focus:text-red-400 focus:bg-red-500/10"
              >
                <Trash className="w-4 h-4" /> Dọn dẹp khách đã bỏ
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImport} 
            accept=".xlsx, .xls" 
            className="hidden" 
          />

          <Button
            className="gap-2 shadow-lg shadow-primary/20"
            onClick={() => setModal({ open: true, type: 'ADD', data: null })}
          >
            <UserPlus className="w-4 h-4" /> Thêm mới
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <div className="relative md:col-span-2 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Tìm theo tên, SĐT, Email..."
            className="pl-10 bg-card/40 border-white/5 h-10"
            value={filters.search}
            onChange={(e) => setFilters(p => ({ ...p, search: e.target.value, page: 1 }))}
          />
        </div>

        <div className="flex items-center gap-2 md:col-span-2">
          <div className="flex bg-card/40 border border-white/5 rounded-md h-[40px] items-center px-1 shadow-sm w-full focus-within:ring-1 focus-within:ring-white/20 focus-within:border-white/10 transition">
            <span className="text-sm text-muted-foreground whitespace-nowrap px-3 pointer-events-none">Từ</span>
            <Input
              type="date"
              className="border-0 bg-transparent flex-1! focus-visible:ring-0 shadow-none px-0! py-0!"
              value={filters.next_appointment_from}
              max={filters.next_appointment_to || undefined}
              onChange={(e) => setFilters(p => ({ ...p, next_appointment_from: e.target.value, page: 1 }))}
            />
            <span className="text-sm text-muted-foreground whitespace-nowrap px-2 pointer-events-none"> Đến</span>
            <Input
              type="date"
              className="border-0 bg-transparent flex-1! focus-visible:ring-0 shadow-none px-0! py-0!"
              value={filters.next_appointment_to}
              min={filters.next_appointment_from || undefined}
              onChange={(e) => setFilters(p => ({ ...p, next_appointment_to: e.target.value, page: 1 }))}
            />
          </div>
        </div>

        <Select value={filters.sort} onValueChange={(v) => setFilters(p => ({ ...p, sort: v, page: 1 }))}>
          <SelectTrigger className="bg-card/40 border-white/5 h-10">
            <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Sắp xếp" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="-createdAt">Mới nhất</SelectItem>
            <SelectItem value="createdAt">Cũ nhất</SelectItem>
            <SelectItem value="full_name">Tên A-Z</SelectItem>
            <SelectItem value="-full_name">Tên Z-A</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-white/5 bg-card/30 backdrop-blur-sm shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent border-white/5">
              <TableHead className="w-[300px]">Khách hàng</TableHead>
              <TableHead>Khu vực</TableHead>
              <TableHead>Trạng thái</TableHead>
              <TableHead>Hẹn lần sau</TableHead>
              <TableHead>Ghi chú</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground italic">
                  Đang tải dữ liệu...
                </TableCell>
              </TableRow>
            ) : list.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                  Không tìm thấy khách hàng nào theo bộ lọc.
                </TableCell>
              </TableRow>
            ) : list.map((c) => (
              <TableRow key={c._id} className="group border-white/5 hover:bg-white/[0.2] transition-all duration-200 cursor-default relative after:absolute after:left-0 after:top-0 after:bottom-0 after:w-[2px] after:bg-primary after:opacity-0 hover:after:opacity-100 after:transition-opacity">
                <TableCell>
                  <Link to={`/customers/${c._id}`} className="flex items-center gap-3 group/link">
                    <Avatar className="h-9 w-9 border border-white/10 group-hover/link:scale-105 transition-transform">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.full_name}`} />
                      <AvatarFallback>{c.full_name?.[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-semibold text-sm group-hover/link:text-primary transition-colors">{c.full_name}</span>
                      <span className="text-[10px] text-muted-foreground uppercase">{c.lifecycle_stage}</span>
                    </div>
                  </Link>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground w-full max-w-[200px]">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate" title={[c.ward_id?.name, c.province_id?.name].filter(Boolean).join(' - ')}>
                      {[c.ward_id?.name, c.province_id?.name].filter(Boolean).join(' - ') || '—'}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className={`font-normal ${STATUS_MAP[c.status]?.color}`}>
                    {STATUS_MAP[c.status]?.label || c.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-3 h-3" />
                    {c.next_appointment?.date ? new Date(c.next_appointment.date).toLocaleDateString('vi-VN') : '—'}
                  </div>
                </TableCell>
                <TableCell>
                  <p className="text-xs text-slate-300 max-w-[150px] truncate" title={c.note}>
                    {c.note || '—'}
                  </p>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          className="gap-2"
                          onClick={() => setModal({ open: true, type: 'EDIT', data: c })}
                        >
                          <Edit className="w-4 h-4" /> Chỉnh sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-destructive" onClick={() => handleDelete(c._id)}>
                          <Trash className="w-4 h-4" /> Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/5 bg-muted/10 flex items-center justify-between">
            <p className="text-xs text-muted-foreground italic">
              Hiển thị {list.length} trên tổng số {total} kết quả
            </p>
            <Pagination className="w-auto mx-0">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => { e.preventDefault(); if (page > 1) handlePageChange(page - 1) }}
                    className={page === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>

                {getPageNumbers().map((p, i) => (
                  <PaginationItem key={i}>
                    {p === '...' ? (
                      <PaginationEllipsis />
                    ) : (
                      <PaginationLink
                        href="#"
                        isActive={page === p}
                        onClick={(e) => { e.preventDefault(); handlePageChange(p) }}
                        className="cursor-pointer"
                      >
                        {p}
                      </PaginationLink>
                    )}
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => { e.preventDefault(); if (page < totalPages) handlePageChange(page + 1) }}
                    className={page === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      <Dialog open={modal.open} onOpenChange={(v) => !v && setModal({ ...modal, open: false })}>
        <DialogContent className="sm:max-w-[900px] border-white/10 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>{modal.type === 'ADD' ? 'Thêm khách hàng' : 'Chỉnh sửa khách hàng'}</DialogTitle>
            <DialogDescription>
              {modal.type === 'ADD'
                ? 'Nhập các thông tin để tạo khách hàng mới.'
                : 'Cập nhật lại thông tin khách hàng.'}
            </DialogDescription>
          </DialogHeader>
          <CustomerForm
            initialData={modal.data}
            loading={actionLoading}
            onSubmit={handleCRUD}
            onCancel={() => setModal({ open: false, type: 'ADD', data: null })}
          />
        </DialogContent>
      </Dialog>

      {/* Advanced Filter Modal */}
      <Dialog open={advModalOpen} onOpenChange={setAdvModalOpen}>
        <DialogContent className="sm:max-w-[600px] border-white/10 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle>Lọc nâng cao</DialogTitle>
            <DialogDescription>
              Tùy chỉnh các bộ lọc để tìm kiếm khách hàng chính xác hơn.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-6 pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Trạng thái</label>
                <Select value={advFilters.status} onValueChange={(v) => setAdvFilters(p => ({ ...p, status: v }))}>
                  <SelectTrigger className="bg-background/50 h-10 w-full">
                    <SelectValue placeholder="Trạng thái" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                    {Object.entries(STATUS_MAP).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Giai đoạn</label>
                <Select value={advFilters.lifecycle_stage} onValueChange={(v) => setAdvFilters(p => ({ ...p, lifecycle_stage: v }))}>
                  <SelectTrigger className="bg-background/50 h-10 w-full">
                    <SelectValue placeholder="Giai đoạn" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Tất cả giai đoạn</SelectItem>
                    {LIFECYCLE_STAGES.map((s) => (
                      <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Khu vực / Địa chỉ (Sau sát nhập)</label>
              <AddressSelector
                version="V2"
                value={{
                  province_id: advFilters.province_id,
                  ward_id: advFilters.ward_id
                }}
                onChange={(vals) => {
                  setAdvFilters(p => ({
                    ...p,
                    province_id: vals.province_id,
                    ward_id: vals.ward_id
                  }))
                }}
              />
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
              <Button type="button" variant="ghost" onClick={() => {
                setAdvFilters({ status: 'ALL', lifecycle_stage: 'ALL', province_id: '', ward_id: '' })
              }}>
                Mặc định
              </Button>
              <Button onClick={applyAdvFilters} className="min-w-[150px]">
                Áp dụng
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
