import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { AdminSidebar, type AdminUser } from './admin-sidebar';

/**
 * Frame for every signed-in admin page: collapsible sidebar (sheet on
 * mobile), a slim top bar with the sidebar toggle, and the page itself.
 * Also mounts the toast area used for save / delete feedback.
 */
export function AdminShell({
  user,
  newInquiries,
  children,
}: {
  user: AdminUser;
  newInquiries: number;
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <AdminSidebar user={user} newInquiries={newInquiries} />

      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <span className="text-small text-muted-foreground">Admin</span>
        </header>

        <div className="flex-1">{children}</div>
      </SidebarInset>

      <Toaster position="bottom-right" />
    </SidebarProvider>
  );
}
