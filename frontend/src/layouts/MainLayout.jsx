import { useNavigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '@/features/auth/authSlice'
import {
  LayoutDashboard,
  Users,
  PhoneCall,
  FileText,
  Wrench,
  LogOut,
  User as UserIcon,
  Settings,
  Bell,
  Sun,
  Moon,
  RefreshCw,
  BarChart3
} from 'lucide-react'
import {
  Avatar,
  AvatarFallback,
  AvatarImage
} from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { useTheme } from '@/components/ThemeProvider'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/customers', label: 'Khách hàng', icon: Users },
  { path: '/interactions', label: 'Chăm sóc', icon: PhoneCall },
  { path: '/contracts', label: 'Hợp đồng', icon: FileText },
  { path: '/tickets', label: 'Bảo hành', icon: Wrench },
  { path: '/reports', label: 'Báo cáo', icon: BarChart3 },
]

export default function MainLayout() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const location = useLocation()
  const { user } = useSelector((s) => s.auth)
  const { theme, setTheme } = useTheme()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleRefresh = () => {
    window.location.reload()
  }

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <div className="flex h-full bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r bg-card/50 backdrop-blur-xl flex flex-col h-full shrink-0">
        <div className="p-6">
          <div className="flex items-center gap-3 px-2">
            <h1 className="font-bold text-xl tracking-tight">
              {import.meta.env.VITE_APP_NAME || 'CRM Lightweight'}
            </h1>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) => cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/10"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className={cn(
                  "w-4 h-4 transition-transform group-hover:scale-110",
                  location.pathname === item.path ? "text-inherit" : "text-muted-foreground"
                )} />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="p-4 mt-auto">
          <Separator className="mb-4 opacity-50" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="w-full justify-start gap-3 px-2 h-12 hover:bg-accent rounded-xl">
                <Avatar className="h-8 w-8 border border-white/10">
                  <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`} />
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {user?.name?.substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold truncate">{user?.name || 'Admin'}</p>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{user?.role || 'Guest'}</p>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56" side="right" sideOffset={10}>
              <DropdownMenuLabel>Tài khoản của tôi</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="gap-2 focus:cursor-pointer">
                <UserIcon className="w-4 h-4" /> Hồ sơ
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 focus:cursor-pointer">
                <Settings className="w-4 h-4" /> Cài đặt
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2 focus:cursor-pointer">
                <Bell className="w-4 h-4" /> Thông báo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive gap-2 focus:cursor-pointer">
                <LogOut className="w-4 h-4" /> Đăng xuất
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-background/30 overflow-hidden">
        <header className="h-16 border-b flex items-center justify-between px-8 bg-card/20 backdrop-blur-md shrink-0">
          <h2 className="text-sm font-medium text-muted-foreground">
            {NAV_ITEMS.find(i => i.path === location.pathname)?.label || 'Dashboard'}
          </h2>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={handleRefresh} title="Tải lại trang">
              <RefreshCw className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8" onClick={toggleTheme} title="Chỉnh sáng tối">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full h-8 w-8">
              <Bell className="w-4 h-4" />
            </Button>
            <Separator orientation="vertical" className="h-4" />
            <span className="text-xs text-muted-foreground">{new Date().toLocaleDateString('vi-VN')}</span>
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
