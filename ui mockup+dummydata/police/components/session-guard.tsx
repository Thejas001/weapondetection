"use client"
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'

export default function SessionGuard({
  children,
  expectedRole
}: {
  children: React.ReactNode
  expectedRole: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (pathname.startsWith('/login') || pathname.startsWith('/signup')) {
      setOk(true)
      return
    }
    fetch('/api/session', {
      credentials: 'include'
    })
    .then(r => r.json())
    .then(data => {
      if (!data.logged_in || data.role !== expectedRole) {
        router.push('/login')
      } else {
        setOk(true)
      }
    })
    .catch(() => { setOk(true) })
  }, [pathname])

  if (!ok) return (
    <div style={{
      display:'flex',
      alignItems:'center',
      justifyContent:'center',
      height:'100vh',
      background:'#0a0a0f',
      color:'#94a3b8',
      fontSize:'14px'
    }}>
      Loading...
    </div>
  )
  return <>{children}</>
}
