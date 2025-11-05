import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import NotificationDropdown from '@/components/NotificationDropdown';
import { Home, Search, Send, MessageSquare, Menu, LogOut, BarChart3, User, Settings, HelpCircle, ChevronDown } from 'lucide-react';

const Navigation = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const {
    user,
    signOut
  } = useAuth();
  const navItems = [{
    href: '/',
    label: 'Home',
    icon: Home
  }, {
    href: '/explore',
    label: 'Explore',
    icon: Search
  }, {
    href: '/sell',
    label: 'Sell',
    icon: Send
  }];
  const isActivePath = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };
  const handleSignOut = async () => {
    await signOut();
    setIsOpen(false);
  };
  const NavLink = ({
    href,
    label,
    className
  }: {
    href: string;
    label: string;
    className?: string;
  }) => <Link to={href} className={cn('relative px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 hover:bg-slate-100/80', isActivePath(href) ? 'text-primary bg-primary/10 shadow-sm' : 'text-slate-600 hover:text-slate-900', className)} onClick={() => setIsOpen(false)}>
      {label}
      {isActivePath(href) && <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-1/2 h-0.5 bg-primary rounded-full" />}
    </Link>;
  const MobileNavLink = ({
    href,
    label,
    icon: Icon
  }: {
    href: string;
    label: string;
    icon: any;
  }) => <Link to={href} className={cn('flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200', isActivePath(href) ? 'text-primary bg-primary/10 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')} onClick={() => setIsOpen(false)}>
      <Icon className="h-5 w-5" />
      {label}
    </Link>;
  return <nav className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur-lg shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Enhanced Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-primary via-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                <span className="text-white font-bold text-lg">N</span>
              </div>
              <div className="absolute -inset-1 bg-gradient-to-br from-primary/20 to-indigo-600/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-baseline space-x-1">
                <span className="font-bold text-xl text-slate-900">NITR</span>
                <span className="font-bold text-xl bg-gradient-to-r from-primary to-indigo-600 bg-clip-text text-transparent">Market</span>
              </div>
              <p className="text-xs text-slate-500 -mt-1">Student Marketplace</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {user && <div className="hidden md:flex items-center space-x-1">
              {navItems.map(item => <NavLink key={item.href} href={item.href} label={item.label} />)}
            </div>}

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {!user && <Link to="/about" className="text-slate-600 hover:text-slate-900 px-3 py-2 text-sm font-medium transition-colors">About</Link>}
            
            {/* Enhanced Messages Icon */}
            {user && <Link to="/messages" className={cn('relative p-2.5 rounded-xl transition-all duration-200 hover:scale-105', isActivePath('/messages') ? 'text-primary bg-primary/10 shadow-sm' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100')}>
                <MessageSquare className="h-5 w-5" />
              </Link>}
            
            {/* Enhanced Notifications */}
            {user && <NotificationDropdown />}
            
            {user ? <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-3 px-3 py-2 h-auto hover:bg-slate-100 rounded-xl transition-all duration-200 hover:shadow-sm">
                    <Avatar className="h-9 w-9 ring-2 ring-primary/20 transition-all duration-200 hover:ring-primary/40">
                      <AvatarImage src={user.user_metadata?.avatar_url} alt={user.user_metadata?.full_name || 'User'} />
                      <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-white text-sm font-semibold">
                        {(user.user_metadata?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-slate-900">
                        {user.user_metadata?.full_name || 'User'}
                      </p>
                      <p className="text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>
                    <ChevronDown className="h-4 w-4 text-slate-400 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 bg-white/95 backdrop-blur-lg border shadow-xl rounded-xl" align="end" forceMount>
                  <div className="px-4 py-3 border-b">
                    <div className="flex items-center space-x-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={user.user_metadata?.avatar_url} alt={user.user_metadata?.full_name || 'User'} className="object-fill" />
                        <AvatarFallback className="bg-gradient-to-br from-primary to-indigo-600 text-white">
                          {(user.user_metadata?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 truncate text-lg">
                          {user.user_metadata?.full_name || 'User'}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-2">
                    <DropdownMenuItem asChild>
                      <Link to="/account/dashboard" className="flex items-center px-4 py-2 text-sm hover:bg-slate-100 rounded-lg mx-2 transition-colors">
                        <BarChart3 className="mr-3 h-4 w-4 text-slate-400" />
                        Dashboard
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/profile" className="flex items-center px-4 py-2 text-sm hover:bg-slate-100 rounded-lg mx-2 transition-colors">
                        <User className="mr-3 h-4 w-4 text-slate-400" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/settings" className="flex items-center px-4 py-2 text-sm hover:bg-slate-100 rounded-lg mx-2 transition-colors">
                        <Settings className="mr-3 h-4 w-4 text-slate-400" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/account/help" className="flex items-center px-4 py-2 text-sm hover:bg-slate-100 rounded-lg mx-2 transition-colors">
                        <HelpCircle className="mr-3 h-4 w-4 text-slate-400" />
                        Help
                      </Link>
                    </DropdownMenuItem>
                  </div>
                  
                  <DropdownMenuSeparator />
                  
                  <div className="py-2">
                    <DropdownMenuItem onClick={handleSignOut} className="flex items-center px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg mx-2 transition-colors">
                      <LogOut className="mr-3 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu> : <>
                <Button asChild variant="outline" size="sm" className="rounded-xl border-slate-200 hover:bg-slate-50 transition-all duration-200">
                  <Link to="/login">Login</Link>
                </Button>
                <Button asChild size="sm" className="rounded-xl bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 shadow-sm transition-all duration-200 hover:shadow-md">
                  <Link to="/register">Sign Up</Link>
                </Button>
              </>}
          </div>

          {/* Enhanced Mobile Navigation */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="sm" className="hover:bg-slate-100 rounded-xl transition-all duration-200">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-white/95 backdrop-blur-lg">
              <div className="flex flex-col space-y-4 mt-8">
                <div className="flex items-center space-x-3 px-4 pb-4 border-b">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-indigo-600 rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-sm">N</span>
                  </div>
                  <div>
                    <span className="font-semibold text-lg text-slate-900">NITR Market</span>
                    <p className="text-xs text-slate-500">Student Marketplace</p>
                  </div>
                </div>
                
                {user && <>
                    <div className="space-y-1 px-2">
                      {navItems.map(item => <MobileNavLink key={item.href} href={item.href} label={item.label} icon={item.icon} />)}
                      <MobileNavLink href="/messages" label="Messages" icon={MessageSquare} />
                    </div>
                    
                    <div className="px-4 pt-4 border-t">
                      <p className="text-sm font-medium text-slate-900 mb-2">My Account</p>
                      <div className="space-y-1">
                        <MobileNavLink href="/account/dashboard" label="Dashboard" icon={BarChart3} />
                        <MobileNavLink href="/account/profile" label="Profile" icon={User} />
                        <MobileNavLink href="/account/settings" label="Settings" icon={Settings} />
                        <MobileNavLink href="/account/help" label="Help" icon={HelpCircle} />
                      </div>
                    </div>
                  </>}

                {!user && <div className="space-y-1 px-2">
                    <MobileNavLink href="/about" label="About" icon={Settings} />
                  </div>}

                <div className="px-4 pt-4 border-t space-y-2">
                  {user ? <Button variant="outline" className="w-full rounded-xl" onClick={handleSignOut}>
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </Button> : <>
                      <Button asChild variant="outline" className="w-full rounded-xl">
                        <Link to="/login" onClick={() => setIsOpen(false)}>Login</Link>
                      </Button>
                      <Button asChild className="w-full rounded-xl bg-gradient-to-r from-primary to-indigo-600">
                        <Link to="/register" onClick={() => setIsOpen(false)}>Sign Up</Link>
                      </Button>
                    </>}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      
      {/* Enhanced tagline */}
      <div className="border-t bg-gradient-to-r from-slate-50/90 to-indigo-50/90 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <p className="text-xs text-slate-600 text-center font-medium">
            {user ? "🎓 Connected to your NITR community" : "✨ Discover what your peers are selling today"}
          </p>
        </div>
      </div>
    </nav>;
};
export default Navigation;
