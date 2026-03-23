import React, { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Clock, MapPin, User, Video } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export default function CalendarView({ interactions, onEdit }) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const daysInMonth = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const date = new Date(year, month, 1)
    const days = []
    
    // Fill previous month days
    const firstDayIndex = date.getDay()
    const prevMonthLastDay = new Date(year, month, 0).getDate()
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthLastDay - i),
        isCurrentMonth: false
      })
    }

    // Fill current month days
    const lastDay = new Date(year, month + 1, 0).getDate()
    for (let i = 1; i <= lastDay; i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      })
    }

    // Fill next month days
    const remainingDays = 42 - days.length
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      })
    }

    return days
  }, [currentDate])

  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))

  const getInteractionsForDate = (date) => {
    return interactions.filter(item => {
      const itemDate = new Date(item.interaction_time)
      return itemDate.getFullYear() === date.getFullYear() &&
             itemDate.getMonth() === date.getMonth() &&
             itemDate.getDate() === date.getDate()
    })
  }

  const monthName = currentDate.toLocaleString('vi-VN', { month: 'long', year: 'numeric' })
  const dayNames = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between bg-card/40 p-3 rounded-xl border border-white/5">
        <h2 className="text-lg font-bold capitalize">{monthName}</h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-8 w-8 rounded-lg"><ChevronLeft size={16} /></Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())} className="h-8 rounded-lg text-xs">Hôm nay</Button>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-8 w-8 rounded-lg"><ChevronRight size={16} /></Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px bg-white/5 rounded-xl border border-white/5 overflow-hidden shadow-2xl">
        {dayNames.map(day => (
          <div key={day} className="bg-muted/30 p-2 text-center text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{day}</div>
        ))}
        {daysInMonth.map((dayObj, i) => {
          const dateInteractions = getInteractionsForDate(dayObj.date)
          const isToday = dayObj.date.toDateString() === new Date().toDateString()
          
          return (
            <div 
              key={i} 
              className={cn(
                "min-h-[110px] bg-card/20 p-2 transition-colors flex flex-col gap-1 border-r border-b border-white/5",
                !dayObj.isCurrentMonth && "opacity-20 grayscale",
                isToday && "bg-primary/5 shadow-[inset_0_0_12px_rgba(var(--primary-rgb),0.05)]",
                dayObj.isCurrentMonth && "hover:bg-white/[0.03]"
              )}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={cn(
                  "text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full",
                  isToday ? "bg-primary text-primary-foreground" : "text-muted-foreground/50"
                )}>
                  {dayObj.date.getDate()}
                </span>
                {dateInteractions.length > 0 && (
                  <Badge variant="secondary" className="px-1 h-4 text-[9px] min-w-[16px] flex justify-center bg-primary/20 text-primary border-none font-bold">
                    {dateInteractions.length}
                  </Badge>
                )}
              </div>
              
              <div className="flex flex-col gap-1 overflow-y-auto max-h-[85px] no-scrollbar">
                {dateInteractions.map(item => (
                  <div 
                    key={item._id}
                    className={cn(
                      "group relative px-1.5 py-1 rounded border shadow-sm transition-colors",
                      item.status === 'PENDING' 
                        ? "bg-blue-500/10 border-blue-500/10 text-blue-400 hover:bg-blue-500/20" 
                        : "bg-green-500/10 border-green-500/10 text-green-400 hover:bg-green-500/20"
                    )}
                  >
                    <div className="text-[9px] font-bold truncate pr-3" title={item.title || item.customer_id?.full_name}>
                      {item.title || item.customer_id?.full_name}
                    </div>
                    
                    <div className="flex items-center justify-between mt-0.5">
                      <div className="flex items-center gap-1 opacity-60 text-[8px]">
                        <Clock size={8} /> {new Date(item.interaction_time).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      
                      <div className="hidden group-hover:flex items-center gap-1 bg-background/80 backdrop-blur-sm rounded px-1 absolute right-0.5 top-0.5 shadow-sm">
                        <button onClick={(e) => { e.stopPropagation(); onEdit(item); }} className="hover:text-primary p-0.5"><Clock size={8} /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
