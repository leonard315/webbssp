'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Menu, Car, Shield, LogOut } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth, useUser } from '@/firebase';
import { initiateEmailSignIn } from '@/firebase/non-blocking-login';
import { signOut } from 'firebase/auth';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSignInSheetOpen, setIsSignInSheetOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const auth = useAuth();
  const { user } = useUser();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSignIn = () => {
    if (!email || !password) {
      // Basic validation to prevent Firebase error
      console.error('Email and password cannot be empty.');
      return;
    }
    initiateEmailSignIn(auth, email, password);
    setIsSignInSheetOpen(false);
    setEmail('');
    setPassword('');
  };

  const handleSignOut = () => {
    signOut(auth);
  };

  const navLinks = [
    { href: '/inventory', label: 'Inventory' },
    { href: '#', label: 'Trade-in' },
    { href: '#', label: 'Financing' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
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

          {/* Auth buttons and Mobile Menu Trigger */}
          <div className="flex items-center gap-4">
            {isMounted && (
              <>
                {user ? (
                  <div className="flex items-center gap-4">
                    <Button variant="ghost" asChild>
                      <Link href="/admin">
                        <Shield className="mr-2 h-4 w-4" />
                        Admin
                      </Link>
                    </Button>
                    <Button variant="outline" onClick={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" />
                      Sign Out
                    </Button>
                  </div>
                ) : (
                  <Sheet
                    open={isSignInSheetOpen}
                    onOpenChange={setIsSignInSheetOpen}
                  >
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
                          <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            className="col-span-3"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                          <Label htmlFor="password" className="text-right">
                            Password
                          </Label>
                          <Input
                            id="password"
                            type="password"
                            className="col-span-3"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <Button type="submit" onClick={handleSignIn}>
                          Sign In
                        </Button>
                      </div>
                      <div className="mt-4 text-center text-sm">
                        Don't have an account?{' '}
                        <Link href="#" className="underline">
                          Sign up
                        </Link>
                      </div>
                    </SheetContent>
                  </Sheet>
                )}

                {/* Mobile Menu */}
                <div className="md:hidden">
                  <Sheet
                    open={isMobileMenuOpen}
                    onOpenChange={setIsMobileMenuOpen}
                  >
                    <SheetTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Menu className="h-5 w-5" />
                        <span className="sr-only">Toggle Menu</span>
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-auto">
                      <div className="grid gap-6 p-6">
                        <Link
                          href="/"
                          className="flex items-center gap-2 font-bold text-lg"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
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
                        {user ? (
                          <div className="flex flex-col gap-2">
                            <Button
                              variant="ghost"
                              asChild
                              onClick={() => setIsMobileMenuOpen(false)}
                            >
                              <Link href="/admin">
                                <Shield className="mr-2 h-4 w-4" />
                                Admin
                              </Link>
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                handleSignOut();
                                setIsMobileMenuOpen(false);
                              }}
                            >
                              <LogOut className="mr-2 h-4 w-4" />
                              Sign Out
                            </Button>
                          </div>
                        ) : (
                          <Button
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setIsSignInSheetOpen(true);
                            }}
                          >
                            Sign In
                          </Button>
                        )}
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
