import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2 } from 'lucide-react'
import AddressSelector from '@/components/customer/AddressSelector'
import { useState } from 'react'

const customerSchema = z.object({
  full_name: z.string().min(2, 'Tên phải có ít nhất 2 ký tự'),
  phone: z.string().regex(/(84|0[3|5|7|8|9])+([0-9]{8})\b/, 'SĐT không hợp lệ (10 số, đầu số VN)'),
  zalo: z.string().optional(),
  email: z.string().email('Email không hợp lệ').optional().or(z.literal('')),
  company_name: z.string().optional(),
  province_id: z.string().min(1, 'Vui lòng chọn Tỉnh/Thành'),
  district_id: z.string().optional().or(z.literal('')),
  ward_id: z.string().min(1, 'Vui lòng chọn Phường/Xã'),
  province_v1_id: z.string().optional(),
  district_v1_id: z.string().optional(),
  ward_v1_id: z.string().optional(),
  street_address: z.string().optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER']).optional(),
  birth_year: z.preprocess((a) => parseInt(a, 10), z.number().min(1940).max(new Date().getFullYear())).optional(),
  role_title: z.string().optional(),
  current_system: z.string().optional(),
  investment_level: z.enum(['NEW', '1-2_YEARS', 'LONG_TERM']).optional(),
  financial_cap: z.enum(['SMALL', 'MEDIUM', 'LARGE', 'PROJECT']).optional(),
  status: z.string(),
  lifecycle_stage: z.enum(['LEAD', 'CUSTOMER']),
  note: z.string().optional(),
  description: z.string().optional(),
})

export default function CustomerForm({ initialData, onSubmit, loading, onCancel }) {
  const [showLegacyAddress, setShowLegacyAddress] = useState(!!initialData?.province_v1_id)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: initialData || {
      full_name: '',
      phone: '',
      zalo: '',
      email: '',
      company_name: '',
      province_id: '',
      district_id: '',
      ward_id: '',
      province_v1_id: '',
      district_v1_id: '',
      ward_v1_id: '',
      street_address: '',
      gender: 'MALE',
      status: 'MỚI GỬI THÔNG TIN',
      lifecycle_stage: 'LEAD',
      note: '',
      description: '',
    }
  })

  const formData = watch()

  const onSubmitForm = (data) => {
    const cleaned = { ...data };

    // Always remove district_id as it's no longer used in V2
    delete cleaned.district_id;

    ['province_v1_id', 'district_v1_id', 'ward_v1_id'].forEach(key => {
      if (!cleaned[key]) delete cleaned[key];
    });

    if (!showLegacyAddress) {
      delete cleaned.province_v1_id;
      delete cleaned.district_v1_id;
      delete cleaned.ward_v1_id;
    }
    onSubmit(cleaned);
  };

  return (
    <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-6 pt-4 max-h-[80vh] overflow-y-auto px-2">
      <div className="space-y-4">
        <h3 className="text-sm font-medium border-b border-white/5 pb-2">Thông tin cơ bản</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="full_name">Họ và tên / Tên Xưởng <span className="text-destructive">*</span></Label>
            <Input {...register('full_name')} id="full_name" placeholder="Nguyễn Văn A" className="bg-background/50" />
            {errors.full_name && <p className="text-destructive text-[10px]">{errors.full_name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Số điện thoại <span className="text-destructive">*</span></Label>
            <Input {...register('phone')} id="phone" placeholder="090..." className="bg-background/50" />
            {errors.phone && <p className="text-destructive text-[10px]">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="zalo">Zalo phụ</Label>
            <Input {...register('zalo')} id="zalo" placeholder="090..." className="bg-background/50" />
            {errors.zalo && <p className="text-destructive text-[10px]">{errors.zalo.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input {...register('email')} id="email" placeholder="abc@gmail.com" className="bg-background/50" />
            {errors.email && <p className="text-destructive text-[10px]">{errors.email.message}</p>}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-medium border-b border-white/5 pb-2">Địa chỉ hiện tại (Sau sát nhập)</h3>
        <AddressSelector
          version="V2"
          value={{
            province_id: formData.province_id,
            district_id: formData.district_id,
            ward_id: formData.ward_id
          }}
          onChange={(vals) => {
            setValue('province_id', vals.province_id)
            setValue('district_id', vals.district_id)
            setValue('ward_id', vals.ward_id)
          }}
          errors={{
            province_id: errors.province_id,
            district_id: errors.district_id,
            ward_id: errors.ward_id
          }}
        />

        <div className="space-y-2">
          <Label htmlFor="street_address">Địa chỉ chi tiết (Số nhà, đường...)</Label>
          <Input {...register('street_address')} id="street_address" placeholder="123 Đường ABC..." className="bg-background/50" />
        </div>

        <div className="flex items-center space-x-2 pt-2">
          <Checkbox
            id="legacy"
            checked={showLegacyAddress}
            onCheckedChange={setShowLegacyAddress}
          />
          <Label htmlFor="legacy" className="text-xs text-muted-foreground cursor-pointer">
            Bổ sung địa chỉ cũ (Trước khi sát nhập) để thuận tiện tìm kiếm
          </Label>
        </div>

        {showLegacyAddress && (
          <div className="p-4 bg-muted/30 rounded-lg space-y-4 mt-2">
            <h4 className="text-xs font-medium">Địa chỉ cũ (V1)</h4>
            <AddressSelector
              version="V1"
              value={{
                province_id: formData.province_v1_id,
                district_id: formData.district_v1_id,
                ward_id: formData.ward_v1_id
              }}
              onChange={(vals) => {
                setValue('province_v1_id', vals.province_id)
                setValue('district_v1_id', vals.district_id)
                setValue('ward_v1_id', vals.ward_id)
              }}
            />
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-medium border-b border-white/5 pb-2">Đặc điểm khách hàng</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Giới tính</Label>
            <Select value={formData.gender} onValueChange={(v) => setValue('gender', v)}>
              <SelectTrigger className="bg-background/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="MALE">Nam</SelectItem>
                <SelectItem value="FEMALE">Nữ</SelectItem>
                <SelectItem value="OTHER">Khác</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="birth_year">Năm sinh</Label>
            <Input {...register('birth_year')} id="birth_year" type="number" placeholder="1990" className="bg-background/50" />
            {errors.birth_year && <p className="text-destructive text-[10px]">{errors.birth_year.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="role_title">Chức vụ</Label>
            <Input {...register('role_title')} id="role_title" placeholder="Chủ xưởng, Quản đốc..." className="bg-background/50" />
          </div>
          <div className="space-y-2">
            <Label>Mức đầu tư</Label>
            <Select value={formData.investment_level} onValueChange={(v) => setValue('investment_level', v)}>
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Chọn mức..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NEW">Mới đầu tư / Khởi nghiệp</SelectItem>
                <SelectItem value="1-2_YEARS">1-2 năm</SelectItem>
                <SelectItem value="LONG_TERM">Lâu năm</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Khả năng tài chính</Label>
            <Select value={formData.financial_cap} onValueChange={(v) => setValue('financial_cap', v)}>
              <SelectTrigger className="bg-background/50">
                <SelectValue placeholder="Chọn quy mô..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SMALL">Nhỏ</SelectItem>
                <SelectItem value="MEDIUM">Vừa</SelectItem>
                <SelectItem value="LARGE">Lớn</SelectItem>
                <SelectItem value="PROJECT">Dự án / Công trình</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Trạng thái</Label>
            <Select value={formData.status} onValueChange={(v) => setValue('status', v)}>
              <SelectTrigger className="bg-background/50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NEW">Mới gửi thông tin</SelectItem>
                <SelectItem value="POTENTIAL">Tiềm năng</SelectItem>
                <SelectItem value="MARKETING">Đang tiếp thị</SelectItem>
                <SelectItem value="SENT_DOC">Gửi tài liệu</SelectItem>
                <SelectItem value="SUCCESS">Thành công</SelectItem>
                <SelectItem value="BO">Từ bỏ</SelectItem>
                <SelectItem value="OLD">Khách cũ</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="current_system">Hiện trạng hệ thống</Label>
          <Textarea {...register('current_system')} id="current_system" placeholder="Mô tả hệ thống hiện tại của khách..." className="bg-background/50 min-h-[80px]" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="note">Ghi chú (Hiển thị ở bảng)</Label>
          <Input {...register('note')} id="note" placeholder="Vd: Chốt tuần sau..." className="bg-background/50" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Mô tả chi tiết</Label>
          <Textarea {...register('description')} id="description" placeholder="Nhập ghi chú chi tiết về khách hàng..." className="bg-background/50 min-h-[120px]" />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-6 border-t border-white/5">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={loading}>
          Hủy
        </Button>
        <Button type="submit" className="min-w-[150px]" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Đang lưu...
            </>
          ) : initialData ? 'Cập nhật khách hàng' : 'Thêm khách hàng'}
        </Button>
      </div>
    </form>
  )
}
