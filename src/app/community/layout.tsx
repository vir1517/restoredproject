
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

export default function CommunityLayout({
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
              <SidebarLink href="/community" label="Community" isActive>
                <Users />
              </SidebarLink>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarLink href="/account" label="My Account">
                <User />
              </SidebarLink>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <div className="flex flex-1 flex-col pb-16 md:pb-0">
          <main className="flex-1 overflow-y-auto bg-muted/20">
            {children}
          </main>
          <BottomBar />
      </div>
    </div>
  );
}
