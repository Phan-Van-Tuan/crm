import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

export function CopyableText({ text, className, iconClassName }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!text) return
    
    window.navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      toast.success('Đã copy số điện thoại')
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {
      toast.error('Copy thất bại')
    })
  }

  return (
    <div className={cn("inline-flex items-center gap-1.5 group/copy", className)}>
      <span>{text}</span>
      <button 
        onClick={handleCopy}
        className={cn(
          "opacity-0 group-hover/copy:opacity-100 transition-opacity p-1 hover:bg-white/10 rounded",
          copied && "opacity-100",
          iconClassName
        )}
        title="Copy"
      >
        {copied ? (
          <Check className="w-3 h-3 text-emerald-400" />
        ) : (
          <Copy className="w-3 h-3 text-muted-foreground" />
        )}
      </button>
    </div>
  )
}
