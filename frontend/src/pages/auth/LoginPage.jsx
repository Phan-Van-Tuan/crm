import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { login } from '@/features/auth/authSlice'
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertCircle, Loader2, Lock, Mail } from "lucide-react"

const loginSchema = z.object({
  email: z.string().email('Email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu phải có ít nhất 6 ký tự'),
})

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { token, loading, error } = useSelector((s) => s.auth)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' }
  })

  if (token) return <Navigate to="/" replace />

  const onSubmit = async (data) => {
    const result = await dispatch(login(data))
    if (!result.error) navigate('/')
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 p-6 relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-[150px] animate-pulse delay-700" />

      <Card className="w-full max-w-md border-white/5 bg-slate-900/40 backdrop-blur-3xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] relative z-10">
        <CardHeader className="space-y-3 text-center pb-8">
          <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-2xl shadow-primary/20 transform hover:scale-110 transition-transform duration-300">
            CL
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight text-white">CRM Lite</CardTitle>
            <CardDescription className="text-slate-400 text-sm">
              Nền tảng quản lý khách hàng tinh gọn & hiệu quả
            </CardDescription>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-5">
            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive text-[13px] p-3.5 rounded-xl flex items-center gap-3 animate-in fade-in zoom-in-95 duration-300">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}
            
            <div className="space-y-2.5">
              <Label htmlFor="email" className="text-slate-300 text-sm ml-1">Email công việc</Label>
              <div className="relative group">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                <Input
                  {...register('email')}
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="bg-slate-950/40 border-white/5 pl-10 h-12 text-white placeholder:text-slate-600 focus:border-primary/50 transition-all rounded-xl"
                />
              </div>
              {errors.email && <p className="text-destructive text-[11px] ml-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between ml-1">
                <Label htmlFor="password" className="text-slate-300 text-sm">Mật khẩu</Label>
                <Button variant="link" className="text-xs text-primary h-auto p-0 font-normal hover:no-underline hover:text-primary/80">
                  Quên mật khẩu?
                </Button>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-primary transition-colors" />
                <Input
                  {...register('password')}
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-slate-950/40 border-white/5 pl-10 h-12 text-white placeholder:text-slate-600 focus:border-primary/50 transition-all rounded-xl"
                />
              </div>
              {errors.password && <p className="text-destructive text-[11px] ml-1">{errors.password.message}</p>}
            </div>
          </CardContent>

          <CardFooter className="pt-2 pb-8">
            <Button 
              type="submit" 
              className="w-full h-12 font-bold text-md rounded-xl bg-gradient-to-r from-primary to-blue-600 hover:opacity-90 shadow-lg shadow-primary/20 transition-all active:scale-[0.98]" 
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Đang xác thực...
                </>
              ) : (
                'Bắt đầu làm việc'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
      
      <p className="absolute bottom-8 text-slate-600 text-[11px] uppercase tracking-[0.2em]">
        © 2026 CRM Lite System • Premium Experience
      </p>
    </div>
  )
}
