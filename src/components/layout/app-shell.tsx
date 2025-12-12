
"use client";
import * as React from "react";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { LayoutGrid, Server, Globe, BarChart, FileText, DollarSign, Menu, Landmark, Bell, HeartPulse } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { XandeumLogo } from "./xandeum-logo";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Skeleton } from "../ui/skeleton";


const menuItems = [
    { href: "/", label: "Dashboard", icon: LayoutGrid },
    { href: "/health", label: "pNode Health", icon: HeartPulse },
    { href: "/map", label: "Storage Map", icon: Globe },
    { href: "/analytics", label: "Analytics", icon: BarChart },
    { href: "/pricing", label: "Pricing", icon: DollarSign },
    { href: "/governance", label: "Governance", icon: Landmark },
    { href: "/docs", label: "Docs", icon: FileText },
];

const SidebarMenuSkeleton = () => (
    <div className="flex flex-col gap-1 p-4">
        {menuItems.map((item) => (
            <Skeleton key={item.label} className="h-10 w-full" />
        ))}
    </div>
);

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isClient, setIsClient] = React.useState(false);
  
  React.useEffect(() => {
    setIsClient(true);
  }, []);
  
  const isMapPage = pathname === '/map';

  const SidebarContentComponent = ({ isSheet = false }: { isSheet?: boolean }) => {
    const MenuComponent = (
        <SidebarMenu>
            {menuItems.map((item) => (
                <SidebarMenuItem key={item.label}>
                    {isSheet ? (
                        <SheetClose asChild>
                            <Link href={item.href} passHref>
                                <SidebarMenuButton
                                    isActive={pathname === item.href}
                                    className="justify-start text-sidebar-muted-foreground hover:text-sidebar-foreground"
                                >
                                   <item.icon className="h-5 w-5 mr-3" />
                                   <span>{item.label}</span>
                                </SidebarMenuButton>
                            </Link>
                        </SheetClose>
                    ) : (
                        <Link href={item.href} passHref>
                            <SidebarMenuButton
                                isActive={pathname === item.href}
                                className="justify-start text-sidebar-muted-foreground hover:text-sidebar-foreground"
                            >
                               <item.icon className="h-5 w-5 mr-3" />
                               <span>{item.label}</span>
                            </SidebarMenuButton>
                        </Link>
                    )}
                </SidebarMenuItem>
            ))}
        </SidebarMenu>
    );

    return (
        <>
            <SidebarHeader className="p-6">
                <div className="flex items-center gap-2">
                    <XandeumLogo className="h-10 w-10" />
                    <div>
                        <p className="font-bold text-lg text-sidebar-foreground">pNode Pulse</p>
                        <p className="text-xs text-sidebar-muted-foreground tracking-widest">XANDEUM EXPLORER</p>
                    </div>
                </div>
            </SidebarHeader>

            <SidebarContent className="flex-1">
                {isClient ? MenuComponent : <SidebarMenuSkeleton />}
            </SidebarContent>
        </>
    );
};


  return (
    <div className="flex min-h-screen w-full bg-background">
      <div className={cn("hidden lg:block z-30")}>
         <Sidebar className={cn(isMapPage ? "bg-sidebar-background/80 backdrop-blur-sm border-r border-white/10" : "bg-sidebar-background")}>
            <SidebarContentComponent />
        </Sidebar>
      </div>
      
      <div className="flex flex-col flex-1">
        <header className="lg:hidden sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background px-4 shrink-0">
          <div className="flex items-center gap-2">
            <Sheet>
                <SheetTrigger asChild>
                    <Button variant="outline" size="icon">
                        <Menu className="h-6 w-6" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64 p-0 border-r-0 bg-sidebar-background text-sidebar-foreground">
                    <SheetTitle className="sr-only">Main Menu</SheetTitle>
                    <SidebarContentComponent isSheet={true} />
                </SheetContent>
            </Sheet>
            <Link href="/" className="flex items-center gap-2">
                <XandeumLogo className="h-8 w-8"/>
                 <p className="font-bold text-md text-foreground">pNode Pulse</p>
            </Link>
          </div>
          <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                <span className="absolute top-1 right-1 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                   <Avatar className="cursor-pointer h-8 w-8">
                      <AvatarImage src="https://picsum.photos/seed/avatar/40/40" />
                      <AvatarFallback>U</AvatarFallback>
                    </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Profile</DropdownMenuItem>
                  <DropdownMenuItem>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
        </header>
        
        <main className={cn("flex-1 overflow-auto bg-background", !isMapPage && "lg:rounded-l-2xl")}>
            {children}
        </main>
      </div>
    </div>
  );
}
