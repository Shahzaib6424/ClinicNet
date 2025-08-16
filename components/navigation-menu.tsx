"use client"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Menu, Users, Pill, User, LogOut } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"

interface NavigationMenuProps {
  onNavigate: (view: string, subView?: string) => void
}

export function NavigationMenu({ onNavigate }: NavigationMenuProps) {
  const { logout } = useAuth()

  const handleLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  return (
    <div className="fixed top-6 right-6 z-50">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className="w-10 h-10 rounded-full border-2 border-white/30 hover:border-white/50 text-white hover:text-white backdrop-blur-sm bg-transparent hover:bg-white/10 shadow-lg hover:shadow-xl transition-all duration-200"
            style={{
              textShadow: "0 0 8px rgba(0,0,0,0.8), 0 0 16px rgba(0,0,0,0.6)",
              filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.3))",
            }}
          >
            <Menu className="w-5 h-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 stunning-card border-white/20 backdrop-blur-md bg-white/95">
          <DropdownMenuItem
            onClick={() => onNavigate("patient")}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-violet-50"
          >
            <Users className="w-4 h-4 text-violet-600" />
            Patient
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => onNavigate("medicine")}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-violet-50"
          >
            <Pill className="w-4 h-4 text-violet-600" />
            Medicine
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-violet-200" />

          <DropdownMenuItem
            onClick={() => onNavigate("doctor-settings")}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-violet-50"
          >
            <User className="w-4 h-4 text-violet-600" />
            Doctor Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator className="bg-violet-200" />

          <DropdownMenuItem
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-red-50 text-red-600"
          >
            <LogOut className="w-4 h-4 text-red-600" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
