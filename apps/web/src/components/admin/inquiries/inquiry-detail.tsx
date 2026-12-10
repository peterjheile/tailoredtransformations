'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArchiveIcon,
  ArchiveRestoreIcon,
  Building2Icon,
  CheckIcon,
  CopyIcon,
  Loader2Icon,
  MailIcon,
  MailOpenIcon,
  PhoneIcon,
  Trash2Icon,
} from 'lucide-react';
import { toast } from 'sonner';
import { setInquiryStatusAction } from '@/lib/actions/admin-inquiries';
import { failureMessage, UNEXPECTED_ERROR } from '@/lib/admin/feedback';
import type { AdminInquiry, InquiryStatus } from '@/lib/types/admin-inquiry';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { DateText } from '@/components/admin/date-text';
import { InquiryStatusBadge } from '@/components/admin/status-badge';
import { DeleteInquiryDialog } from './delete-inquiry-dialog';
import { contactMethodLabels, serviceLabel } from './inquiry-meta';

/**
 * One inquiry in full. Opening a new inquiry marks it as read (the admin can
 * mark it unread again). Status buttons save straight away.
 */
export function InquiryDetail({ inquiry: initialInquiry }: { inquiry: AdminInquiry }) {
  const router = useRouter();
  const [previousInquiry, setPreviousInquiry] = useState(initialInquiry);

  const [inquiry, setInquiry] = useState(initialInquiry);

  if (previousInquiry !== initialInquiry) {
    setPreviousInquiry(initialInquiry);
    setInquiry(initialInquiry);
  }
  const [pendingStatus, setPendingStatus] = useState<InquiryStatus | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const autoRead = useRef(false);

  async function changeStatus(next: InquiryStatus, { quiet = false } = {}) {
    const previous = inquiry;
    setPendingStatus(next);
    setInquiry({ ...previous, status: next });

    try {
      const result = await setInquiryStatusAction(previous.id, next);
      if (!result.success) {
        setInquiry(previous);
        toast.error(failureMessage(result));
        return;
      }
      setInquiry(result.data);
      router.refresh(); // updates the sidebar's new-inquiries badge
      if (!quiet) {
        toast.success(
          next === 'archived'
            ? 'Inquiry archived.'
            : next === 'new'
              ? 'Marked as unread.'
              : 'Marked as read.',
        );
      }
    } catch {
      setInquiry(previous);
      if (!quiet) toast.error(UNEXPECTED_ERROR);
    } finally {
      setPendingStatus(null);
    }
  }

  // Opening a new inquiry counts as reading it.
  useEffect(() => {
    if (autoRead.current || initialInquiry.status !== 'new') return;
    autoRead.current = true;
    void changeStatus('read', { quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prefersPhone = inquiry.preferredContact === 'phone' && inquiry.phone;
  const firstName = inquiry.name.split(' ')[0];
  const replySubject = encodeURIComponent(
    `Re: your inquiry${inquiry.serviceTitle ? ` about ${inquiry.serviceTitle}` : ''}`,
  );

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Card>
        <CardHeader className="gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <InquiryStatusBadge status={inquiry.status} />
            <Badge variant="outline">{serviceLabel(inquiry)}</Badge>
          </div>
          <CardTitle className="text-h4">Message</CardTitle>
          <CardDescription>
            Received <DateText value={inquiry.createdAt} variant="datetime" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="max-w-prose whitespace-pre-wrap text-body">{inquiry.message}</p>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{inquiry.name}</CardTitle>
            {inquiry.organization && (
              <CardDescription className="flex items-center gap-1.5">
                <Building2Icon className="size-3.5" aria-hidden="true" />
                {inquiry.organization}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3 rounded-md bg-highlight-subtle px-3 py-2 text-small text-highlight-subtle-foreground">
              <span>Prefers to be contacted by</span>
              <strong className="inline-flex items-center gap-1.5 font-semibold">
                {inquiry.preferredContact === 'phone' ? (
                  <PhoneIcon className="size-3.5" aria-hidden="true" />
                ) : (
                  <MailIcon className="size-3.5" aria-hidden="true" />
                )}
                {contactMethodLabels[inquiry.preferredContact]}
              </strong>
            </div>

            <dl className="flex flex-col gap-3 text-small">
              <ContactRow label="Email" value={inquiry.email} href={`mailto:${inquiry.email}`} />
              {inquiry.phone ? (
                <ContactRow
                  label="Phone"
                  value={inquiry.phone}
                  href={`tel:${inquiry.phone.replace(/[^\d+]/g, '')}`}
                />
              ) : (
                <div className="flex flex-col gap-0.5">
                  <dt className="text-muted-foreground">Phone</dt>
                  <dd className="text-muted-foreground">Not given</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-col gap-2">
              {prefersPhone ? (
                <a
                  href={`tel:${inquiry.phone!.replace(/[^\d+]/g, '')}`}
                  className={cn(buttonVariants(), 'no-underline')}
                >
                  <PhoneIcon aria-hidden="true" />
                  Call {firstName}
                </a>
              ) : null}
              <a
                href={`mailto:${inquiry.email}?subject=${replySubject}`}
                className={cn(
                  buttonVariants({ variant: prefersPhone ? 'outline' : 'default' }),
                  'no-underline',
                )}
              >
                <MailIcon aria-hidden="true" />
                Reply by email
              </a>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>
              Privacy notice accepted <DateText value={inquiry.consentAt} />.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {inquiry.status === 'new' ? (
              <StatusButton
                pending={pendingStatus === 'read'}
                disabled={pendingStatus !== null}
                onClick={() => changeStatus('read')}
              >
                <MailOpenIcon aria-hidden="true" />
                Mark as read
              </StatusButton>
            ) : (
              <StatusButton
                pending={pendingStatus === 'new'}
                disabled={pendingStatus !== null}
                onClick={() => changeStatus('new')}
              >
                <MailIcon aria-hidden="true" />
                Mark as unread
              </StatusButton>
            )}
            {inquiry.status === 'archived' ? (
              <StatusButton
                pending={pendingStatus === 'read'}
                disabled={pendingStatus !== null}
                onClick={() => changeStatus('read')}
              >
                <ArchiveRestoreIcon aria-hidden="true" />
                Move back to inbox
              </StatusButton>
            ) : (
              <StatusButton
                pending={pendingStatus === 'archived'}
                disabled={pendingStatus !== null}
                onClick={() => changeStatus('archived')}
              >
                <ArchiveIcon aria-hidden="true" />
                Archive
              </StatusButton>
            )}
            <Button
              variant="ghost"
              className="justify-start text-destructive hover:text-destructive"
              onClick={() => setDeleteOpen(true)}
              disabled={pendingStatus !== null}
            >
              <Trash2Icon aria-hidden="true" />
              Delete inquiry
            </Button>
          </CardContent>
        </Card>
      </div>

      <DeleteInquiryDialog
        inquiry={inquiry}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => {
          router.push('/admin/inquiries');
          router.refresh();
        }}
      />
    </div>
  );
}

function StatusButton({
  pending,
  disabled,
  onClick,
  children,
}: {
  pending: boolean;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button variant="outline" className="justify-start" disabled={disabled} onClick={onClick}>
      {pending ? <Loader2Icon className="animate-spin" aria-hidden="true" /> : children}
      {pending && <span>Saving...</span>}
    </Button>
  );
}

function ContactRow({ label, value, href }: { label: string; value: string; href: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error('Could not copy. Select the text instead.');
    }
  }

  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex items-center justify-between gap-2">
        <a href={href} className="min-w-0 truncate font-medium text-brand">
          {value}
        </a>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7 shrink-0"
          onClick={copy}
        >
          {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          <span className="sr-only">{copied ? 'Copied' : `Copy ${label.toLowerCase()}`}</span>
        </Button>
      </dd>
    </div>
  );
}
