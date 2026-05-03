import type { Metadata } from "next"
import "./globals.css"
export const metadata: Metadata = {
  title: "SentinelAI Police",
}
export default function RootLayout({children}:{children:React.ReactNode}) {
  return (
    <html lang="en">
      <body style={{margin:0,padding:0,background:"#0a0a0f",fontFamily:"Inter,system-ui,sans-serif"}}>
        {children}
      </body>
    </html>
  )
}
