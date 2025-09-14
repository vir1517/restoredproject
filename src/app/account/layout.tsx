
"use client";

import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarLink,
  SidebarContent,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { Home, User, Compass, Users } from 'lucide-react';
import { BottomBar } from '@/components/ui/bottom-bar';
import { KathaLogo } from '@/components/KathaLogo';

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full">
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <KathaLogo className="h-6 w-6 text-primary" />
            <h2 className="text-lg font-bold tracking-tighter">Katha</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarLink href="/home" label="Home">
                <Home />
              </SidebarLink>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarLink href="/discover" label="Discover">
                <Compass />
              </SidebarLink>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarLink href="/community" label="Community">
                <Users />
              </SidebarLink>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarLink href="/account" label="My Account" isActive>
                <User />
              </SidebarLink>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col pb-16 md:pb-0">
          <header className="sticky top-0 z-10 flex h-14 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6 md:hidden">
            <h1 className="text-lg font-semibold md:text-xl">My Account</h1>
          </header>
          <main className="flex flex-1 flex-col p-4 sm:p-6">
            {children}
          </main>
          <BottomBar />
      </div>
    </div>
  );
}
