"use client";

import Link from "next/link";
import {
  BookOpen,
  Users,
  Library,
  UserCircle,
  LogIn,
  LogOut,
  Menu,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import React, { useState } from "react"; // Added React import
import { useRouter } from "next/navigation";

const NavLink: React.FC<{
  href: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
}> = ({ href, children, icon, onClick }) => (
  <Link href={href} passHref>
    <Button
      variant="ghost"
      className="w-full justify-start text-sm"
      onClick={onClick}
    >
      {icon &&
        React.cloneElement(icon as React.ReactElement, {
          className: "mr-2 h-4 w-4",
        })}
      {children}
    </Button>
  </Link>
);

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    router.push("/login");
  };

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const commonLinks = (
    <>
      <NavLink href="/books" icon={<BookOpen />} onClick={closeMobileMenu}>
        Books
      </NavLink>
      <NavLink href="/authors" icon={<Users />} onClick={closeMobileMenu}>
        Authors
      </NavLink>
      <NavLink href="/clubs" icon={<Library />} onClick={closeMobileMenu}>
        Book Clubs
      </NavLink>
    </>
  );

  return (
    <nav className="bg-card border-b shadow-sm sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" passHref>
            <span className="text-2xl font-bold text-primary cursor-pointer">
              BeyondBook
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-2">
            {commonLinks}
            {user ? (
              <>
                <NavLink href="/profile" icon={<UserCircle />}>
                  Profile
                </NavLink>
                <Button
                  variant="ghost"
                  onClick={handleLogout}
                  className="text-sm"
                >
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </Button>
              </>
            ) : (
              <NavLink href="/login" icon={<LogIn />}>
                Login
              </NavLink>
            )}
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="w-[250px] sm:w-[300px] bg-card"
              >
                <div className="flex flex-col space-y-2 p-4">
                  <Link href="/" passHref>
                    <span
                      className="text-2xl font-bold text-primary mb-4 cursor-pointer block"
                      onClick={closeMobileMenu}
                    >
                      BeyondBook
                    </span>
                  </Link>
                  {commonLinks}
                  {user ? (
                    <>
                      <NavLink
                        href="/profile"
                        icon={<UserCircle />}
                        onClick={closeMobileMenu}
                      >
                        Profile
                      </NavLink>
                      <Button
                        variant="ghost"
                        onClick={handleLogout}
                        className="w-full justify-start text-sm"
                      >
                        <LogOut className="mr-2 h-4 w-4" /> Logout
                      </Button>
                    </>
                  ) : (
                    <NavLink
                      href="/login"
                      icon={<LogIn />}
                      onClick={closeMobileMenu}
                    >
                      Login
                    </NavLink>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
}
