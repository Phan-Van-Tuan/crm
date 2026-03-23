import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCustomerById } from '@/features/customer/customerSlice'
import { fetchInteractions } from '@/features/interaction/interactionSlice'
import { fetchContracts } from '@/features/contract/contractSlice'
import { fetchTickets } from '@/features/ticket/ticketSlice'
import {
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Building2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  MessageSquare,
  History,
  LifeBuoy
} from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CopyableText } from '@/components/ui/copyable-text'

const STATUS_MAP = {
  NEW: { label: 'Mới', color: 'bg-sky-500/10 text-sky-400 border-sky-500/20' },
  POTENTIAL: { label: 'Tiềm năng', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  MARKETING: { label: 'Đang tiếp thị', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  SENT_DOC: { label: 'Gửi tài liệu', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  SUCCESS: { label: 'Thành công', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  BO: { label: 'Từ bỏ', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
  OLD: { label: 'Khách cũ', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
}

export default function CustomerDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const { currentCustomer: c, loading } = useSelector((s) => s.customer)
  const { list: interactions } = useSelector((s) => s.interaction)
  const { list: contracts } = useSelector((s) => s.contract)
  const { list: tickets } = useSelector((s) => s.ticket)

  useEffect(() => {
    dispatch(fetchCustomerById(id))
    dispatch(fetchInteractions(id))
    dispatch(fetchContracts(id))
    dispatch(fetchTickets({ customer_id: id }))
  }, [dispatch, id])

  if (loading || !c) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <p className="text-muted-foreground animate-pulse">Đang tải thông tin khách hàng...</p>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6 animate-in fade-in duration-500">
      <Link to="/customers">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-white mb-2">
          <ChevronLeft className="w-4 h-4" /> Quay lại danh sách
        </Button>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Profile Card */}
        <div className="space-y-6">
          <Card className="border-white/5 bg-card/30 backdrop-blur-sm overflow-hidden">
            <div className="h-24 bg-gradient-to-r from-primary/20 to-blue-600/20" />
            <CardContent className="relative pt-0 px-6 pb-6">
              <div className="absolute -top-28 left-6">
                <Avatar className="h-24 w-24 border-4 border-slate-950 shadow-2xl bg-white">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${c.full_name}`} />
                  <AvatarFallback className="text-xl">{c.full_name[0]}</AvatarFallback>
                </Avatar>
              </div>

              <div className="mt-14 space-y-4">
                <div>
                  <h2 className="text-2xl font-bold">{c.full_name}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="outline" className={STATUS_MAP[c.status]?.color}>
                      {STATUS_MAP[c.status]?.label}
                    </Badge>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{c.lifecycle_stage}</span>
                  </div>
                </div>

                <Separator className="bg-white/5" />

                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Phone className="w-4 h-4 text-primary" />
                    <CopyableText text={c.phone} />
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Mail className="w-4 h-4 text-primary" />
                    <CopyableText text={c.email || '—'} className="truncate" />
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-300">
                    <Building2 className="w-4 h-4 text-primary" />
                    <span>{c.company_name || 'Cá nhân'}</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm text-slate-300">
                    <MapPin className="w-4 h-4 text-primary mt-0.5" />
                    <span>
                      {[c.ward_id?.name, c.district_id?.name, c.province_id?.name].filter(Boolean).join(', ') || 'Chưa cập nhật địa chỉ'}
                    </span>
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-2 gap-2">
                  <Button variant="outline" className="w-full text-xs h-9 border-white/5 bg-white/5">Sửa thông tin</Button>
                  <Button className="w-full text-xs h-9">Tạo Ticket</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/5 bg-card/30 backdrop-blur-sm">
            <CardHeader className="pb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">Thống kê nhanh</CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Tổng tương tác</span>
                <span className="font-bold text-white">{interactions.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Hợp đồng hiện tại</span>
                <span className="font-bold text-emerald-400">{contracts.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Yêu cầu hỗ trợ</span>
                <span className="font-bold text-amber-400">{tickets.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Tabs Content */}
        <div className="lg:col-span-2 space-y-6">
          <Tabs defaultValue="timeline" className="w-full">
            <TabsList className="bg-white/5 border border-white/5">
              <TabsTrigger value="timeline" className="gap-2">
                <History className="w-4 h-4" /> Dòng thời gian
              </TabsTrigger>
              <TabsTrigger value="contracts" className="gap-2">
                <FileText className="w-4 h-4" /> Hợp đồng
              </TabsTrigger>
              <TabsTrigger value="tickets" className="gap-2">
                <LifeBuoy className="w-4 h-4" /> Hỗ trợ
              </TabsTrigger>
              <TabsTrigger value="notes" className="gap-2">
                <MessageSquare className="w-4 h-4" /> Ghi chú
              </TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="mt-6">
              <Card className="border-white/5 bg-card/30 backdrop-blur-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" /> Lịch sử tương tác
                  </h3>
                  <Button variant="outline" size="sm" className="h-8 border-white/5">Thêm bản ghi</Button>
                </div>

                <ScrollArea className="h-[500px] pr-4">
                  <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-4 before:w-px before:bg-white/5">
                    {interactions.length === 0 ? (
                      <p className="text-center text-muted-foreground italic py-12">Chưa có lịch sử tương tác</p>
                    ) : interactions.map((it) => (
                      <div key={it._id} className="relative pl-10">
                        <div className="absolute left-2.5 top-1.5 w-3 h-3 rounded-full bg-primary border-4 border-slate-950 z-10" />
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white uppercase">{it.type}</span>
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {new Date(it.interaction_date).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed bg-white/5 p-3 rounded-lg border border-white/5">
                            {it.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </Card>
            </TabsContent>

            <TabsContent value="contracts" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contracts.length === 0 ? (
                  <Card className="md:col-span-2 border-white/5 bg-card/30 p-12 text-center text-muted-foreground italic">
                    Chưa có hợp đồng nào
                  </Card>
                ) : contracts.map(con => (
                  <Card key={con._id} className="border-white/5 bg-card/30 hover:bg-white/5 transition-colors group">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline" className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">Active</Badge>
                        <span className="text-[10px] text-muted-foreground">{con.contract_number}</span>
                      </div>
                      <CardTitle className="text-lg mt-2">{con.machine_id?.model_name || 'Máy photocopy'}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 pb-4">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Giá thuê:</span>
                        <span className="font-bold text-white">{con.rental_price?.toLocaleString()}đ</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-400">Ngày hết hạn:</span>
                        <span className="text-white">{new Date(con.end_date).toLocaleDateString()}</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tickets" className="mt-6">
              <Card className="border-white/5 bg-card/30 backdrop-blur-sm p-6">
                <div className="space-y-4">
                  {tickets.length === 0 ? (
                    <p className="text-center text-muted-foreground italic py-12">Chưa có yêu cầu hỗ trợ nào</p>
                  ) : tickets.map(t => (
                    <div key={t._id} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <div className={`p-2 rounded-lg ${t.priority === 'CRITICAL' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                        <LifeBuoy className="w-5 h-5" />
                      </div>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-sm">{t.title}</h4>
                          <Badge variant="secondary" className="text-[10px]">{t.status}</Badge>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-1">{t.description}</p>
                        <div className="flex items-center gap-4 pt-1">
                          <span className="text-[10px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {new Date(t.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="notes" className="mt-6">
              <Card className="border-white/5 bg-card/30 backdrop-blur-sm p-6">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Ghi chú nhanh (Hiển thị ở bảng)</h3>
                    <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                      <p className="text-sm text-slate-200">
                        {c.note || <span className="text-muted-foreground italic text-xs">Chưa có ghi chú nhanh</span>}
                      </p>
                    </div>
                  </div>

                  <Separator className="bg-white/5" />

                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">Mô tả chi tiết</h3>
                    <div className="p-4 rounded-lg bg-white/5 border border-white/5 min-h-[200px]">
                      <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                        {c.description || <span className="text-muted-foreground italic text-xs">Chưa có mô tả chi tiết</span>}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
