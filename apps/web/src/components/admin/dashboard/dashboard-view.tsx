import Link from 'next/link';
import {
  ArrowRightIcon,
  CircleAlertIcon,
  ExternalLinkIcon,
  InboxIcon,
  ListOrderedIcon,
  PlusIcon,
  SettingsIcon,
  ShieldCheckIcon,
  type LucideIcon,
} from 'lucide-react';
import type { AdminService } from '@/lib/types/admin-service';
import type { AdminInquiry } from '@/lib/types/admin-inquiry';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DateText } from '@/components/admin/date-text';
import { PageHeader } from '@/components/admin/page-header';
import { InquiryStatusBadge, ServiceStatusBadge } from '@/components/admin/status-badge';
import { SampleDataNotice } from '@/components/admin/inquiries/sample-data-notice';
import { serviceLabel } from '@/components/admin/inquiries/inquiry-meta';
import { cn } from '@/lib/utils';

const RECENT = 5;
const DAY = 24 * 60 * 60 * 1000;

export function DashboardView({
  user,
  services,
  inquiries,
  now,
}: {
  user: { name: string; email: string };
  /** null when the services API could not be reached. */
  services: AdminService[] | null;
  inquiries: AdminInquiry[];
  now: number;
}) {
  const firstName = user.name.split(' ')[0] || user.name;

  const published = services?.filter((service) => service.isPublished).length ?? 0;
  const drafts = (services?.length ?? 0) - published;
  const recentServices = [...(services ?? [])]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, RECENT);

  const newInquiries = inquiries.filter((inquiry) => inquiry.status === 'new').length;
  const since = now - 30 * DAY;
  const last30Days = inquiries.filter(
    (inquiry) => new Date(inquiry.createdAt).getTime() >= since,
  ).length;
  const recentInquiries = inquiries
    .filter((inquiry) => inquiry.status !== 'archived')
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, RECENT);

  return (
    <>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="What is happening on the website at a glance."
        actions={
          <Link href="/admin/services/new" className={cn(buttonVariants(), 'no-underline')}>
            <PlusIcon aria-hidden="true" />
            New service
          </Link>
        }
      />

      {services === null && (
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>Services could not be loaded</AlertTitle>
          <AlertDescription>
            The server did not respond. Refresh the page to try again.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="New inquiries"
          value={newInquiries}
          detail={`${last30Days} in the last 30 days`}
          href="/admin/inquiries?status=new"
          highlight={newInquiries > 0}
        />
        <StatCard
          label="Services"
          value={services?.length ?? '–'}
          detail="In total"
          href="/admin/services"
        />
        <StatCard
          label="Published"
          value={services ? published : '–'}
          detail="Live on the website"
          href="/admin/services"
        />
        <StatCard
          label="Drafts"
          value={services ? drafts : '–'}
          detail="Hidden from visitors"
          href="/admin/services"
        />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent inquiries</CardTitle>
            <CardDescription>The latest messages from the contact form.</CardDescription>
            <CardAction>
              <SampleDataNotice compact />
            </CardAction>
          </CardHeader>
          <CardContent>
            {recentInquiries.length === 0 ? (
              <p className="py-6 text-center text-small text-muted-foreground">
                No open inquiries.
              </p>
            ) : (
              <ul className="-mx-2 flex flex-col">
                {recentInquiries.map((inquiry) => (
                  <li key={inquiry.id}>
                    <Link
                      href={`/admin/inquiries/${inquiry.id}`}
                      className="flex items-center gap-3 rounded-md px-2 py-2.5 text-foreground no-underline hover:bg-accent"
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span
                          className={cn(
                            'truncate',
                            inquiry.status === 'new' ? 'font-semibold' : 'font-medium',
                          )}
                        >
                          {inquiry.name}
                        </span>
                        <span className="truncate text-small text-muted-foreground">
                          {serviceLabel(inquiry)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        {inquiry.status === 'new' && <InquiryStatusBadge status="new" />}
                        <DateText
                          value={inquiry.createdAt}
                          variant="relative"
                          className="text-xs text-muted-foreground"
                        />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <FooterLink href="/admin/inquiries">View all inquiries</FooterLink>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recently updated services</CardTitle>
            <CardDescription>Jump back into what you were editing.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentServices.length === 0 ? (
              <p className="py-6 text-center text-small text-muted-foreground">
                {services === null ? 'Unavailable right now.' : 'No services yet.'}
              </p>
            ) : (
              <ul className="-mx-2 flex flex-col">
                {recentServices.map((service) => (
                  <li key={service.id}>
                    <Link
                      href={`/admin/services/${service.id}`}
                      className="flex items-center gap-3 rounded-md px-2 py-2.5 text-foreground no-underline hover:bg-accent"
                    >
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate font-medium">{service.title}</span>
                        <DateText
                          value={service.updatedAt}
                          variant="relative"
                          className="truncate text-small text-muted-foreground"
                        />
                      </span>
                      <ServiceStatusBadge isPublished={service.isPublished} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
          <CardFooter>
            <FooterLink href="/admin/services">Manage services</FooterLink>
          </CardFooter>
        </Card>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 sm:grid-cols-2">
            <QuickAction href="/admin/services/new" icon={PlusIcon} label="New service" />
            <QuickAction
              href="/admin/services"
              icon={ListOrderedIcon}
              label="Change service order"
            />
            <QuickAction
              href="/admin/inquiries?status=new"
              icon={InboxIcon}
              label="Read new inquiries"
            />
            <QuickAction href="/" icon={ExternalLinkIcon} label="View live site" external />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Signed in as {user.name} ({user.email})
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3 rounded-md bg-brand-subtle px-3 py-2.5 text-small text-brand-subtle-foreground">
              <ShieldCheckIcon className="size-4 shrink-0" aria-hidden="true" />
              Two-factor authentication is on.
            </div>
          </CardContent>
          <CardFooter>
            <Link
              href="/admin/settings"
              className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'no-underline')}
            >
              <SettingsIcon aria-hidden="true" />
              Security settings
            </Link>
          </CardFooter>
        </Card>
      </div>
    </>
  );
}

function StatCard({
  label,
  value,
  detail,
  href,
  highlight = false,
}: {
  label: string;
  value: number | string;
  detail: string;
  href: string;
  highlight?: boolean;
}) {
  return (
    <Link href={href} className="group rounded-xl no-underline">
      <Card
        className={cn(
          'h-full gap-2 py-5 transition-colors group-hover:border-ring',
          highlight && 'border-highlight bg-highlight-subtle text-highlight-subtle-foreground',
        )}
      >
        <CardHeader className="px-5">
          <CardDescription className={cn(highlight && 'text-highlight-subtle-foreground')}>
            {label}
          </CardDescription>
          <CardTitle className="text-h3 tabular-nums">{value}</CardTitle>
        </CardHeader>
        <CardContent
          className={cn(
            'px-5 text-small text-muted-foreground',
            highlight && 'text-highlight-subtle-foreground',
          )}
        >
          {detail}
        </CardContent>
      </Card>
    </Link>
  );
}

function QuickAction({
  href,
  icon: ActionIcon,
  label,
  external = false,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
}) {
  const content = (
    <>
      <ActionIcon aria-hidden="true" />
      {label}
    </>
  );
  const className = cn(buttonVariants({ variant: 'outline' }), 'justify-start no-underline');
  return external ? (
    <a href={href} target="_blank" rel="noreferrer" className={className}>
      {content}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-small font-medium text-brand no-underline hover:underline"
    >
      {children}
      <ArrowRightIcon className="size-4" aria-hidden="true" />
    </Link>
  );
}
