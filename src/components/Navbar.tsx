import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  ListChecks, 
  RotateCcw, 
  Zap, 
  Flame, 
  Settings2, 
  Plus, 
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';

export type NavTab = 'dashboard' | 'tasks' | 'recovery' | 'energy' | 'streaks' | 'settings';

interface NavbarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  overdueCount: number;
  recoveryTokens: number;
  currentStreak: number;
  onOpenQuickAdd: () => void;
  userName: string;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  overdueCount,
  recoveryTokens,
  currentStreak,
  onOpenQuickAdd,
  userName,
  isDrawerOpen,
  onCloseDrawer,
}) => {
  const navRef = useRef<HTMLElement>(null);
  const [navDimensions, setNavDimensions] = useState({ width: 0, height: 68 });

  // Measure dynamic navbar width & height to calculate exact SVG notch curve
  useEffect(() => {
    const updateDimensions = () => {
      if (navRef.current) {
        const rect = navRef.current.getBoundingClientRect();
        setNavDimensions({
          width: Math.round(rect.width) || (typeof window !== 'undefined' ? window.innerWidth : 390),
          height: Math.round(rect.height) || 68,
        });
      } else {
        setNavDimensions({
          width: typeof window !== 'undefined' ? window.innerWidth : 390,
          height: 68,
        });
      }
    };

    updateDimensions();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && navRef.current) {
      ro = new ResizeObserver(() => {
        updateDimensions();
      });
      ro.observe(navRef.current);
    }

    window.addEventListener('resize', updateDimensions);
    return () => {
      window.removeEventListener('resize', updateDimensions);
      if (ro) ro.disconnect();
    };
  }, []);

  // Close drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        onCloseDrawer();
      }
    };

    if (isDrawerOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDrawerOpen, onCloseDrawer]);

  // Full item configurations for desktop sidebar
  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Home',
      icon: LayoutDashboard,
      inactiveBg: 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400',
      activeBg: 'bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-200 ring-1.5 ring-indigo-400/40 dark:ring-indigo-400/50 shadow-xs',
    },
    {
      id: 'tasks' as NavTab,
      label: 'Tasks',
      icon: ListChecks,
      inactiveBg: 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
      activeBg: 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-200 ring-1.5 ring-emerald-400/40 dark:ring-emerald-400/50 shadow-xs',
    },
    {
      id: 'recovery' as NavTab,
      label: 'Recover',
      icon: RotateCcw,
      badge: overdueCount > 0 ? overdueCount : undefined,
      inactiveBg: 'bg-purple-50/90 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
      activeBg: 'bg-purple-100 dark:bg-purple-900/70 text-purple-700 dark:text-purple-200 ring-1.5 ring-purple-400/40 dark:ring-purple-400/50 shadow-xs',
    },
    {
      id: 'energy' as NavTab,
      label: 'Energy',
      icon: Zap,
      inactiveBg: 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      activeBg: 'bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-200 ring-1.5 ring-amber-400/40 dark:ring-amber-400/50 shadow-xs',
    },
    {
      id: 'streaks' as NavTab,
      label: 'Streaks',
      icon: Flame,
      inactiveBg: 'bg-pink-50/90 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400',
      activeBg: 'bg-pink-100 dark:bg-pink-900/70 text-pink-700 dark:text-pink-200 ring-1.5 ring-pink-400/40 dark:ring-pink-400/50 shadow-xs',
    },
    {
      id: 'settings' as NavTab,
      label: 'Settings',
      icon: Settings2,
      inactiveBg: 'bg-sky-50/90 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400',
      activeBg: 'bg-sky-100 dark:bg-sky-900/70 text-sky-700 dark:text-sky-200 ring-1.5 ring-sky-400/40 dark:ring-sky-400/50 shadow-xs',
    },
  ];

  // The 4 main sections in the slide-in Navigation Drawer
  const drawerSections = [
    {
      id: 'tasks' as NavTab,
      label: 'Tasks',
      subtitle: 'Manage & view all scheduled tasks',
      icon: ListChecks,
      inactiveBg: 'bg-emerald-50/90 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
      activeBg: 'bg-emerald-100 dark:bg-emerald-900/70 text-emerald-700 dark:text-emerald-200 ring-1.5 ring-emerald-400/40 dark:ring-emerald-400/50 shadow-xs',
    },
    {
      id: 'recovery' as NavTab,
      label: 'Recover',
      subtitle: 'Missed tasks & smart reschedule',
      icon: RotateCcw,
      badge: overdueCount > 0 ? overdueCount : undefined,
      inactiveBg: 'bg-purple-50/90 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400',
      activeBg: 'bg-purple-100 dark:bg-purple-900/70 text-purple-700 dark:text-purple-200 ring-1.5 ring-purple-400/40 dark:ring-purple-400/50 shadow-xs',
    },
    {
      id: 'energy' as NavTab,
      label: 'Energy Match',
      subtitle: 'Match work to your energy level',
      icon: Zap,
      inactiveBg: 'bg-amber-50/90 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
      activeBg: 'bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-200 ring-1.5 ring-amber-400/40 dark:ring-amber-400/50 shadow-xs',
    },
    {
      id: 'streaks' as NavTab,
      label: 'Streaks & Progress',
      subtitle: 'Consistency scores & tokens',
      icon: Flame,
      inactiveBg: 'bg-pink-50/90 dark:bg-pink-950/50 text-pink-600 dark:text-pink-400',
      activeBg: 'bg-pink-100 dark:bg-pink-900/70 text-pink-700 dark:text-pink-200 ring-1.5 ring-pink-400/40 dark:ring-pink-400/50 shadow-xs',
    },
  ];

  // SVG Curved Notch Calculations
  // Width of phone/tablet screen
  const width = navDimensions.width || (typeof window !== 'undefined' ? window.innerWidth : 390);
  const height = Math.max(navDimensions.height, 68);
  const cx = width / 2;

  // Notch dimensions (proportional to 54px circular button)
  const notchWidth = 48; // half width of notch cutout
  const notchDepth = 38; // depth of the U-shaped dip

  // Seamless C1 continuous bezier curve for the U-shaped notch
  const fillPath = `
    M 0,0
    L ${cx - notchWidth},0
    C ${cx - 38},0 ${cx - 33},8 ${cx - 30},18
    C ${cx - 27},28 ${cx - 18},${notchDepth} ${cx},${notchDepth}
    C ${cx + 18},${notchDepth} ${cx + 27},28 ${cx + 30},18
    C ${cx + 33},8 ${cx + 38},0 ${cx + notchWidth},0
    L ${width},0
    L ${width},${height}
    L 0,${height}
    Z
  `;

  const strokePath = `
    M 0,0.5
    L ${cx - notchWidth},0.5
    C ${cx - 38},0.5 ${cx - 33},8.5 ${cx - 30},18.5
    C ${cx - 27},28.5 ${cx - 18},${notchDepth + 0.5} ${cx},${notchDepth + 0.5}
    C ${cx + 18},${notchDepth + 0.5} ${cx + 27},28.5 ${cx + 30},18.5
    C ${cx + 33},8.5 ${cx + 38},0.5 ${cx + notchWidth},0.5
    L ${width},0.5
  `;

  return (
    <>
      {/* =========================================
          DESKTOP SIDEBAR (lg:flex)
          ========================================= */}
      <aside className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 z-30 select-none">
        {/* Brand */}
        <div className="p-6 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('dashboard')}>
            <img
              src="/assets/aistudio/image_a0849d1e.png"
              alt="FocusFlow Logo"
              className="w-10 h-10 rounded-2xl object-cover shadow-md shadow-indigo-500/25 ring-1 ring-black/5 dark:ring-white/10"
            />
            <div>
              <span className="font-extrabold text-lg tracking-tight text-zinc-900 dark:text-white block leading-none">
                FocusFlow
              </span>
              <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase mt-1 block">
                Smart To-Do
              </span>
            </div>
          </div>
        </div>

        {/* Quick Add CTA */}
        <div className="px-5 pt-5 pb-2">
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="w-full py-3 px-4 rounded-2xl font-semibold text-sm text-white bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
            <span>New Task</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-bold'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800/40'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                    isActive ? item.activeBg : item.inactiveBg
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Sidebar Widget: Streak & Recovery Tokens */}
        <div className="p-4 m-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-orange-500" />
              Streak
            </span>
            <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
              {currentStreak} Days
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
              Tokens
            </span>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {recoveryTokens} / 3
            </span>
          </div>
        </div>

        {/* User Mini Profile */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white font-bold text-xs uppercase shrink-0">
              {userName.charAt(0) || 'A'}
            </div>
            <div className="truncate">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 block truncate">
                {userName}
              </span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block truncate">
                Productivity Master
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================
          MOBILE NAVIGATION DRAWER & BACKDROP
          ========================================= */}
      {/* Semi-transparent dark backdrop overlay */}
      <div 
        className={`lg:hidden fixed inset-0 z-50 bg-black/50 dark:bg-black/75 backdrop-blur-xs transition-opacity duration-300 ease-in-out ${
          isDrawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onCloseDrawer}
        aria-hidden={!isDrawerOpen}
      />

      {/* Left Slide-in Drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Drawer"
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col transform transition-transform duration-300 ease-in-out ${
          isDrawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Drawer Header: Branding + Close Button */}
        <div className="p-4 sm:p-5 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div 
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseDrawer();
            }}
          >
            <img
              src="/assets/aistudio/image_a0849d1e.png"
              alt="FocusFlow Logo"
              className="w-9 h-9 rounded-xl object-cover shadow-md shadow-indigo-500/25 ring-1 ring-black/5 dark:ring-white/10"
            />
            <div>
              <span className="font-extrabold text-base tracking-tight text-zinc-900 dark:text-white block leading-tight">
                FocusFlow
              </span>
              <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 tracking-wider uppercase block">
                Smart To-Do
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseDrawer}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 stroke-[2]" />
          </button>
        </div>

        {/* Drawer Navigation List: Tasks, Recover, Energy, Streaks */}
        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Navigation
          </div>

          {drawerSections.map(item => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseDrawer();
                }}
                className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer text-left ${
                  isActive
                    ? 'bg-zinc-100 dark:bg-zinc-800/90 text-zinc-900 dark:text-white font-bold ring-1.5 ring-zinc-300 dark:ring-zinc-700 shadow-xs'
                    : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40 text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-9.5 h-9.5 rounded-xl flex items-center justify-center shrink-0 transition-transform ${
                    isActive ? item.activeBg : item.inactiveBg
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="truncate">
                    <div className="text-sm font-semibold leading-tight flex items-center gap-2">
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                          Active
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-zinc-400 dark:text-zinc-500 truncate mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                {item.badge !== undefined && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-rose-500 text-white shadow-xs shrink-0 ml-2 animate-pulse">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Drawer Footer: Streak, Tokens & Profile */}
        <div className="p-4 border-t border-zinc-100 dark:border-zinc-800/80 space-y-3">
          <div className="p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200/80 dark:border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                Streak
              </span>
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100">
                {currentStreak} Days
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                Tokens
              </span>
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                {recoveryTokens} / 3
              </span>
            </div>
          </div>

          {/* Mini User Profile */}
          <div className="flex items-center gap-2.5 px-1">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-teal-400 flex items-center justify-center text-white font-bold text-xs uppercase shrink-0">
              {userName.charAt(0) || 'A'}
            </div>
            <div className="truncate">
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200 block truncate">
                {userName}
              </span>
              <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block truncate">
                FocusFlow Workspace
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* =========================================
          CURVED NOTCH MOBILE BOTTOM NAVIGATION BAR
          Features:
          - Semicircular concave U-shaped center notch
          - Centered prominent circular purple Add Task button (+, 54px)
          - Left: Dashboard
          - Right: Settings
          - Crisp 1px top stroke and natural drop-shadow contour
          - Dark mode and safe-area inset support
          ========================================= */}
      <nav 
        ref={navRef}
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 select-none pb-[max(0.6rem,env(safe-area-inset-bottom))]"
      >
        {/* Curved Notch SVG Mask & Background */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none drop-shadow-[0_-4px_16px_rgba(0,0,0,0.06)] dark:drop-shadow-[0_-4px_24px_rgba(0,0,0,0.4)]"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="none"
        >
          {/* Main solid navbar background */}
          <path 
            d={fillPath} 
            className="fill-white dark:fill-zinc-900 transition-colors duration-200" 
          />
          {/* Subtle top edge border stroke following the notch curve */}
          <path 
            d={strokePath} 
            fill="none" 
            className="stroke-zinc-200/90 dark:stroke-zinc-800 transition-colors duration-200" 
            strokeWidth="1" 
          />
        </svg>

        {/* 3-Column Navigation Controls Grid */}
        <div className="relative z-10 grid grid-cols-3 items-center w-full max-w-md mx-auto h-[64px] px-2">
          {/* 1. Left: Dashboard */}
          <div className="flex justify-center items-center w-full">
            <button
              type="button"
              onClick={() => {
                onSelectTab('dashboard');
                onCloseDrawer();
              }}
              className="flex flex-col items-center justify-center py-1 px-2 transition-transform active:scale-95 cursor-pointer group focus:outline-none"
              aria-label="Dashboard"
            >
              <div className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                currentTab === 'dashboard'
                  ? 'bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-200 ring-1.5 ring-indigo-400/40 dark:ring-indigo-400/50 shadow-xs'
                  : 'bg-indigo-50/90 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 group-hover:scale-105'
              }`}>
                <LayoutDashboard className={`w-[22px] h-[22px] transition-transform duration-200 ${
                  currentTab === 'dashboard' ? 'stroke-[2.25] scale-105' : 'stroke-[1.8]'
                }`} />
              </div>
              <span className={`text-[10px] sm:text-[11px] mt-1 tracking-tight truncate max-w-full text-center transition-colors ${
                currentTab === 'dashboard'
                  ? 'text-zinc-900 dark:text-zinc-100 font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 font-medium group-hover:text-zinc-800 dark:group-hover:text-zinc-200'
              }`}>
                Dashboard
              </span>
            </button>
          </div>

          {/* 2. Center: Prominent Circular Purple Add Task Button (+) in Curved Notch */}
          <div className="flex flex-col items-center justify-center -top-4 sm:-top-4.5 relative">
            <button
              type="button"
              onClick={() => {
                onOpenQuickAdd();
                onCloseDrawer();
              }}
              className="w-13.5 h-13.5 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-600 to-violet-500 hover:from-indigo-500 hover:to-violet-400 active:scale-95 text-white shadow-lg shadow-indigo-600/40 hover:shadow-indigo-600/50 flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus:ring-4 focus:ring-indigo-500/25 group"
              aria-label="Add new task"
            >
              <Plus className="w-6 h-6 stroke-[2.75] transition-transform duration-200 group-hover:rotate-90" />
            </button>
            <span className="text-[10px] sm:text-[11px] mt-1 tracking-tight truncate max-w-full text-center text-zinc-600 dark:text-zinc-400 font-semibold group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
              Add Task
            </span>
          </div>

          {/* 3. Right: Settings */}
          <div className="flex justify-center items-center w-full">
            <button
              type="button"
              onClick={() => {
                onSelectTab('settings');
                onCloseDrawer();
              }}
              className="flex flex-col items-center justify-center py-1 px-2 transition-transform active:scale-95 cursor-pointer group focus:outline-none"
              aria-label="Settings"
            >
              <div className={`relative w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 ${
                currentTab === 'settings'
                  ? 'bg-sky-100 dark:bg-sky-900/70 text-sky-700 dark:text-sky-200 ring-1.5 ring-sky-400/40 dark:ring-sky-400/50 shadow-xs'
                  : 'bg-sky-50/90 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 group-hover:scale-105'
              }`}>
                <Settings2 className={`w-[22px] h-[22px] transition-transform duration-200 ${
                  currentTab === 'settings' ? 'stroke-[2.25] scale-105' : 'stroke-[1.8]'
                }`} />
              </div>
              <span className={`text-[10px] sm:text-[11px] mt-1 tracking-tight truncate max-w-full text-center transition-colors ${
                currentTab === 'settings'
                  ? 'text-zinc-900 dark:text-zinc-100 font-bold'
                  : 'text-zinc-500 dark:text-zinc-400 font-medium group-hover:text-zinc-800 dark:group-hover:text-zinc-200'
              }`}>
                Settings
              </span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
