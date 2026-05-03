"use client"
import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

const PUBLIC_PATHS = ["/login", "/signup", "/register"]

export default function SessionGuard({
  children,
  expectedRole,
}: {
  children: React.ReactNode
  expectedRole: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [allowed, setAllowed] = useState(false)

  useEffect(() => {
    // Allow public pages without auth check
    if (PUBLIC_PATHS.some(p => 
      pathname.startsWith(p)
    )) {
      setAllowed(true)
      return
    }

    // Check session with Flask
    fetch(`http://${window.location.hostname}:5000/api/session`, {
      credentials: "include",
    })
      .then((r) => r.json())
      .then((data) => {
        if (
          !data.logged_in ||
          data.role !== expectedRole
        ) {
          router.replace("/login")
        } else {
          setAllowed(true)
        }
      })
      .catch(() => {
        // Flask unreachable - allow in dev
        setAllowed(true)
      })
  }, [pathname])

  if (!allowed) {
    return (
      <div
        style={{
          height: "100vh",
          background: "#0a0a0f",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#94a3b8",
          fontFamily: "system-ui",
          fontSize: "14px",
        }}
      >
        Loading...
      </div>
    )
  }

  return <>{children}</>
}
