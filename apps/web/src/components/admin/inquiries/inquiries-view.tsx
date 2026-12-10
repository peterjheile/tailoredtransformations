'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  InboxIcon,
  MailIcon,
  MailOpenIcon,
  MoreHorizontalIcon,
  Trash2Icon,
} from 'lucide-react';
import { toast } from 'sonner';
import { setInquiryStatusAction } from '@/lib/actions/admin-inquiries';
import { failureMessage, UNEXPECTED_ERROR } from '@/lib/admin/feedback';
import type { AdminInquiry, InquiryStatus } from '@/lib/types/admin-inquiry';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '@/components/ui/empty';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DateText } from '@/components/admin/date-text';
import { InquiryStatusBadge } from '@/components/admin/status-badge';
import { DeleteInquiryDialog } from './delete-inquiry-dialog';
import {
  ContactMethod,
  NO_SERVICE,
  countByStatus,
  serviceLabel,
  serviceOptions,
} from './inquiry-meta';
import { cn } from '@/lib/utils';

type StatusFilter = InquiryStatus | 'all';
const statusTabs: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Inbox' },
  { value: 'new', label: 'New' },
  { value: 'read', label: 'Read' },
  { value: 'archived', label: 'Archived' },
];
const ALL_SERVICES = 'all';

const isStatus = (value: string | null): value is InquiryStatus =>
  value === 'new' || value === 'read' || value === 'archived';

/**
 * Inquiry inbox. Filters live in the URL (?status=new&service=speaking) so a
 * filtered view can be bookmarked and survives a refresh.
 */
export function InquiriesView({ inquiries: initialInquiries }: { inquiries: AdminInquiry[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [previousInquiries, setPreviousInquiries] = useState(initialInquiries);

  const [inquiries, setInquiries] = useState(initialInquiries);

  if (previousInquiries !== initialInquiries) {
    setPreviousInquiries(initialInquiries);
    setInquiries(initialInquiries);
  }
  const [pending, setPending] = useState<Set<string>>(new Set());
  const [deleteTarget, setDeleteTarget] = useState<AdminInquiry | null>(null);

  const statusParam = searchParams.get('status');
  const status: StatusFilter = isStatus(statusParam) ? statusParam : 'all';
  const service = searchParams.get('service') ?? ALL_SERVICES;

  const counts = useMemo(() => countByStatus(inquiries), [inquiries]);
  const serviceItems = useMemo(
    () => [{ value: ALL_SERVICES, label: 'All services' }, ...serviceOptions(inquiries)],
    [inquiries],
  );

  const visible = inquiries.filter(
    (inquiry) =>
      (status === 'all' ? inquiry.status !== 'archived' : inquiry.status === status) &&
      (service === ALL_SERVICES ||
        (service === NO_SERVICE ? inquiry.service === null : inquiry.service === service)),
  );

  function setFilter(key: 'status' | 'service', value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value === 'all') params.delete(key);
    else params.set(key, value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  async function changeStatus(inquiry: AdminInquiry, next: InquiryStatus) {
    setPending((current) => new Set(current).add(inquiry.id));
    setInquiries((current) =>
      current.map((item) => (item.id === inquiry.id ? { ...item, status: next } : item)),
    );

    try {
      const result = await setInquiryStatusAction(inquiry.id, next);
      if (!result.success) {
        setInquiries((current) => current.map((item) => (item.id === inquiry.id ? inquiry : item)));
        toast.error(failureMessage(result));
        return;
      }
      setInquiries((current) =>
        current.map((item) => (item.id === inquiry.id ? result.data : item)),
      );
      router.refresh(); // updates the sidebar's new-inquiries badge
      toast.success(
        next === 'archived'
          ? `Archived the inquiry from ${inquiry.name}.`
          : next === 'read'
            ? `Marked ${inquiry.name}'s inquiry as read.`
            : `Marked ${inquiry.name}'s inquiry as unread.`,
      );
    } catch {
      setInquiries((current) => current.map((item) => (item.id === inquiry.id ? inquiry : item)));
      toast.error(UNEXPECTED_ERROR);
    } finally {
      setPending((current) => {
        const nextSet = new Set(current);
        nextSet.delete(inquiry.id);
        return nextSet;
      });
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs value={status} onValueChange={(value) => setFilter('status', String(value))}>
          <TabsList aria-label="Filter by status">
            {statusTabs.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="gap-1.5">
                {tab.label}
                <span className="text-xs text-muted-foreground tabular-nums">
                  {tab.value === 'all' ? counts.new + counts.read : counts[tab.value]}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <Select
          items={serviceItems}
          value={service}
          onValueChange={(value) => setFilter('service', value ?? ALL_SERVICES)}
        >
          <SelectTrigger className="w-full sm:w-64" aria-label="Filter by service of interest">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {serviceItems.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {inquiries.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <InboxIcon />
            </EmptyMedia>
            <EmptyTitle>No inquiries yet</EmptyTitle>
            <EmptyDescription>
              Messages sent through the contact form will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : visible.length === 0 ? (
        <Empty className="border">
          <EmptyHeader>
            <EmptyTitle>Nothing matches these filters</EmptyTitle>
            <EmptyDescription>Try another status or service.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => router.replace(pathname, { scroll: false })}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead className="hidden lg:table-cell">Service of interest</TableHead>
                <TableHead className="hidden md:table-cell">Prefers</TableHead>
                <TableHead className="w-28">Received</TableHead>
                <TableHead className="w-24">Status</TableHead>
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((inquiry) => {
                const isNew = inquiry.status === 'new';
                const busy = pending.has(inquiry.id);
                return (
                  <TableRow key={inquiry.id} className={cn(isNew && 'bg-highlight-subtle/40')}>
                    <TableCell className="max-w-0 min-w-64">
                      <Link
                        href={`/admin/inquiries/${inquiry.id}`}
                        className="flex flex-col gap-0.5 text-foreground no-underline group"
                      >
                        <span className="flex items-baseline gap-2">
                          <span
                            className={cn(
                              'truncate group-hover:underline',
                              isNew ? 'font-semibold' : 'font-medium',
                            )}
                          >
                            {inquiry.name}
                          </span>
                          {inquiry.organization && (
                            <span className="truncate text-xs text-muted-foreground">
                              {inquiry.organization}
                            </span>
                          )}
                        </span>
                        <span className="truncate text-small text-muted-foreground">
                          {inquiry.message}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="hidden text-small lg:table-cell">
                      {serviceLabel(inquiry)}
                    </TableCell>
                    <TableCell className="hidden text-small md:table-cell">
                      <ContactMethod method={inquiry.preferredContact} />
                    </TableCell>
                    <TableCell className="text-small text-muted-foreground">
                      <DateText value={inquiry.createdAt} variant="relative" />
                    </TableCell>
                    <TableCell>
                      <InquiryStatusBadge status={inquiry.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          disabled={busy}
                          render={<Button variant="ghost" size="icon" className="size-8" />}
                        >
                          <MoreHorizontalIcon aria-hidden="true" />
                          <span className="sr-only">
                            Actions for the inquiry from {inquiry.name}
                          </span>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {inquiry.status === 'new' ? (
                            <DropdownMenuItem onClick={() => changeStatus(inquiry, 'read')}>
                              <MailOpenIcon aria-hidden="true" />
                              Mark as read
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => changeStatus(inquiry, 'new')}>
                              <MailIcon aria-hidden="true" />
                              Mark as unread
                            </DropdownMenuItem>
                          )}
                          {inquiry.status === 'archived' ? (
                            <DropdownMenuItem onClick={() => changeStatus(inquiry, 'read')}>
                              <ArchiveRestoreIcon aria-hidden="true" />
                              Move back to inbox
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => changeStatus(inquiry, 'archived')}>
                              <ArchiveIcon aria-hidden="true" />
                              Archive
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleteTarget(inquiry)}
                          >
                            <Trash2Icon aria-hidden="true" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <DeleteInquiryDialog
        inquiry={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onDeleted={(id) => {
          setInquiries((current) => current.filter((item) => item.id !== id));
          router.refresh();
        }}
      />
    </div>
  );
}
