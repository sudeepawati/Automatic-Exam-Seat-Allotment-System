import { Link, useLocation } from "wouter";
import { useAuth, useLogout } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { GraduationCap, LogOut, LayoutDashboard, UserPlus, LogIn, Menu } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const { user } = useAuth();
  const logout = useLogout();
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  const getDashboardPath = () => {
    if (!user) return "/";
    switch (user.role) {
      case "admin": return "/admin";
      case "teacher": return "/teacher";
      case "student": return "/student";
      default: return "/";
    }
  };

  const NavLinks = () => (
    <>
      <Link href="/" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/' ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
        Home
      </Link>

      {!user ? (
        <>
          <Link href="/register" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/register' ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
            Student Register
          </Link>
          <div className="h-4 w-px bg-border hidden md:block mx-2" />
          <Link href="/login/student" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/login/student' ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
            Student Login
          </Link>
          <Link href="/login/teacher" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/login/teacher' ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
            Teacher Login
          </Link>
          <Link href="/login/admin" className={`text-sm font-medium transition-colors hover:text-primary ${location === '/login/admin' ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
            Admin Login
          </Link>
        </>
      ) : (
        <>
          <Link href={getDashboardPath()} className={`text-sm font-medium transition-colors hover:text-primary ${location.startsWith(`/${user.role}`) ? 'text-primary' : 'text-muted-foreground'}`} onClick={closeMenu}>
            Dashboard
          </Link>
          <div className="flex items-center gap-4 mt-4 md:mt-0 md:ml-auto">
            <span className="text-sm text-muted-foreground">Logged in as <strong className="text-foreground">{user.name}</strong></span>
            <Button variant="outline" size="sm" onClick={() => { logout.mutate(); closeMenu(); }} disabled={logout.isPending}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <Link href="/" className="font-display font-bold text-lg hidden sm:block">
              Exam Seat Allotment
            </Link>
            <Link href="/" className="font-display font-bold text-lg sm:hidden">
              ESA System
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6 flex-1 justify-end">
            <NavLinks />
          </nav>

          {/* Mobile Nav */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <SheetHeader>
                  <SheetTitle className="font-display flex items-center gap-2">
                    <GraduationCap className="h-5 w-5 text-primary" />
                    Navigation
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-4 mt-8">
                  <NavLinks />
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
