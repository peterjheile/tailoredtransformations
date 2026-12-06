'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLinkIcon,
  InboxIcon,
  LayersIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  type LucideIcon,
} from 'lucide-react';
import LogoutButton from '@/components/auth/logout-button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { site } from '@/content/site';

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Exact match only (the dashboard), otherwise any sub-page counts. */
  exact?: boolean;
};

const navItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboardIcon, exact: true },
  { label: 'Services', href: '/admin/services', icon: LayersIcon },
  { label: 'Inquiries', href: '/admin/inquiries', icon: InboxIcon },
  { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
];

export type AdminUser = {
  name: string;
  email: string;
};

export function AdminSidebar({ user, newInquiries }: { user: AdminUser; newInquiries: number }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  const isActive = (item: NavItem) =>
    item.exact
      ? pathname === item.href
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={
                <Link href="/admin" onClick={() => setOpenMobile(false)} className="no-underline" />
              }
            >
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-small font-semibold text-sidebar-primary-foreground"
              >
                {site.name.charAt(0)}
              </span>
              <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate font-semibold">{site.name}</span>
                <span className="truncate text-xs text-muted-foreground">Admin</span>
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const active = isActive(item);
                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.label}
                      render={
                        <Link
                          href={item.href}
                          aria-current={active ? 'page' : undefined}
                          onClick={() => setOpenMobile(false)}
                          className="no-underline"
                        />
                      }
                    >
                      <item.icon aria-hidden="true" />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                    {item.href === '/admin/inquiries' && newInquiries > 0 && (
                      <SidebarMenuBadge
                        aria-label={`${newInquiries} new`}
                        className="bg-highlight-subtle text-highlight-subtle-foreground"
                      >
                        {newInquiries}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator />

        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  tooltip="View site"
                  render={<a href="/" target="_blank" rel="noreferrer" className="no-underline" />}
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  <span>View site</span>
                  <span className="sr-only">(opens in a new tab)</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex flex-col gap-3 rounded-md p-2 group-data-[collapsible=icon]:hidden">
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-small font-semibold">{user.name}</span>
            <span className="truncate text-xs text-muted-foreground">{user.email}</span>
          </div>
          <div className="[&_button]:w-full [&>div]:items-stretch">
            <LogoutButton redirectTo="/admin/login" />
          </div>
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
