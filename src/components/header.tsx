'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, Car } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const navLinks = [
    { href: '/inventory', label: 'Inventory' },
    { href: '#', label: 'Trade-in' },
    { href: '#', label: 'Financing' },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 md:bottom-auto md:border-b md:border-t-0">
      <div className="container flex h-16 max-w-7xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-bold text-lg">
          <Car className="h-6 w-6 text-primary" />
          <span className="hidden md:inline">Sportscar Hub</span>
          <span className="sr-only md:hidden">Sportscar Hub</span>
        </Link>
        
        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {navLinks.map((link) => (
            <Link
              key={`${link.href}-${link.label}`}
              href={link.href}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Mobile Navigation (placeholder on desktop) */}
        <div className="md:hidden">
            {/* The mobile menu trigger will be rendered on the client */}
        </div>

        <div className="flex items-center gap-4">
          {isMounted && (
            <>
              {/* Desktop Sign In */}
              <div className="hidden md:flex">
                 <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline">Sign In</Button>
                  </SheetTrigger>
                  <SheetContent side="right">
                    <SheetHeader>
                      <SheetTitle>Sign In</SheetTitle>
                    </SheetHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="email" className="text-right">
                          Email
                        </Label>
                        <Input id="email" type="email" placeholder="you@example.com" className="col-span-3" />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="password" className="text-right">
                          Password
                        </Label>
                        <Input id="password" type="password" className="col-span-3" />
                      </div>
                    </div>
                    <div className="flex justify-end">
                       <Button type="submit">Sign In</Button>
                    </div>
                    <div className="mt-4 text-center text-sm">
                      Don't have an account?{' '}
                      <Link href="#" className="underline">
                        Sign up
                      </Link>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>

              {/* Mobile Menu */}
              <div className="md:hidden">
                <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                      <Menu className="h-5 w-5" />
                      <span className="sr-only">Toggle Menu</span>
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="bottom" className="h-4/5">
                    <div className="grid gap-6 p-6">
                      <Link href="/" className="flex items-center gap-2 font-bold text-lg">
                        <Car className="h-6 w-6 text-primary" />
                        <span>Sportscar Hub</span>
                      </Link>
                      <nav className="grid gap-4">
                        {navLinks.map((link) => (
                          <Link
                            key={`${link.href}-${link.label}-mobile`}
                            href={link.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="text-lg font-medium transition-colors hover:text-primary"
                          >
                            {link.label}
                          </Link>
                        ))}
                      </nav>
                      <Button>Sign In</Button>
                    </div>
                  </SheetContent>
                </Sheet>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
