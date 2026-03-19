"use client"
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function RootPage() {
  const router = useRouter()
  useEffect(() => {
    router.replace('/police/dashboard')
  }, [])
  return (
    <div style={{
      display:'flex',
      alignItems:'center',
      justifyContent:'center',
      height:'100vh',
      background:'#0a0a0f',
      color:'#94a3b8'
    }}>
      Loading...
    </div>
  )
}
