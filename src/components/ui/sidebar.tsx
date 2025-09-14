
"use client"

import * as React from "react"
import Link, { type LinkProps } from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export function Sidebar({ children }: { children: React.ReactNode }) {
    return (
        <aside
            className={cn(
                "sticky top-0 h-screen flex-col bg-sidebar-background text-sidebar-foreground hidden md:flex"
            )}
        >
            {children}
        </aside>
    );
}

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
    return (
        <div
        ref={ref}
        className={cn(
            "flex h-14 items-center border-b border-sidebar-border px-4",
            className
        )}
        {...props}
        />
    )
});
SidebarHeader.displayName = "SidebarHeader";

export const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("flex-1 overflow-y-auto", className)} {...props} />;
});
SidebarContent.displayName = "SidebarContent";

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return <div ref={ref} className={cn("mt-auto border-t border-sidebar-border p-2", className)} {...props} />;
});
SidebarFooter.displayName = "SidebarFooter";


export const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.HTMLAttributes<HTMLUListElement>
>(({ className, ...props }, ref) => (
  <ul
    ref={ref}
    className={cn("flex flex-col gap-1 p-2", className)}
    {...props}
  />
));
SidebarMenu.displayName = "SidebarMenu";


export const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.HTMLAttributes<HTMLLIElement>
>(({ className, ...props }, ref) => (
  <li
    ref={ref}
    className={cn("group/menu-item relative", className)}
    {...props}
  />
));
SidebarMenuItem.displayName = "SidebarMenuItem";

type SidebarLinkProps = LinkProps & {
  label: string;
  isActive?: boolean;
  className?: string;
  children: React.ReactNode;
};

export const SidebarLink = ({
  href,
  label,
  isActive: manualIsActive,
  className,
  children,
  ...props
}: SidebarLinkProps) => {
  const pathname = usePathname();
  const isActive = manualIsActive ?? (pathname === href || (href !== '/home' && pathname.startsWith(href as string)));

  return (
    <Link
      href={href}
      className={cn(
        buttonVariants({ variant: isActive ? "secondary" : "ghost" }),
        "w-full justify-start gap-2",
        isActive && "bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent/90",
        className
      )}
      {...props}
    >
      {children}
      <span>{label}</span>
    </Link>
  );
};
