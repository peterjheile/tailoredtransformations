'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  ExternalLinkIcon,
  GripVerticalIcon,
  Loader2Icon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  LayersIcon,
} from 'lucide-react';
import { toast } from 'sonner';
import { reorderServicesAction, setServicePublishedAction } from '@/lib/actions/admin-services';
import { failureMessage, UNEXPECTED_ERROR } from '@/lib/admin/feedback';
import type { AdminService } from '@/lib/types/admin-service';
import { Icon } from '@/components/website/icon';
import { Button, buttonVariants } from '@/components/ui/button';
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
import { Switch } from '@/components/ui/switch';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { DateText } from '@/components/admin/date-text';
import { ServiceStatusBadge } from '@/components/admin/status-badge';
import { DeleteServiceDialog } from './delete-service-dialog';
import { cn } from '@/lib/utils';

const byOrder = (a: AdminService, b: AdminService) => a.order - b.order;

/**
 * All services, in website order. Drag the handle (or focus it and use
 * Space + arrow keys) to reorder; the new order is saved straight away.
 * Publish switches and deletes also save immediately and roll back on failure.
 */
export function ServicesTable({ services: initialServices }: { services: AdminService[] }) {
  const [services, setServices] = useState(() => [...initialServices].sort(byOrder));
  const [pendingPublish, setPendingPublish] = useState<Set<string>>(new Set());
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminService | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const replaceService = (updated: AdminService) =>
    setServices((current) =>
      current.map((service) => (service.id === updated.id ? updated : service)),
    );

  async function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over || active.id === over.id || isSavingOrder) return;

    const previous = services;
    const from = previous.findIndex((service) => service.id === active.id);
    const to = previous.findIndex((service) => service.id === over.id);
    const reordered = arrayMove(previous, from, to);

    setServices(reordered);
    setIsSavingOrder(true);

    try {
      const result = await reorderServicesAction({ ids: reordered.map((service) => service.id) });

      if (!result.success) {
        setServices(previous);
        toast.error(`Order not saved. ${failureMessage(result)}`);
        return;
      }

      setServices([...result.data].sort(byOrder));
      toast.success('Order saved.');
    } catch {
      setServices(previous);
      toast.error(`Order not saved. ${UNEXPECTED_ERROR}`);
    } finally {
      setIsSavingOrder(false);
    }
  }

  async function handlePublishedChange(service: AdminService, isPublished: boolean) {
    setPendingPublish((current) => new Set(current).add(service.id));
    replaceService({ ...service, isPublished });

    try {
      const result = await setServicePublishedAction(service.id, isPublished);

      if (!result.success) {
        replaceService(service);
        toast.error(failureMessage(result));
        return;
      }

      replaceService(result.data);
      toast.success(
        isPublished
          ? `"${service.title}" is live on the website.`
          : `"${service.title}" is now a draft.`,
      );
    } catch {
      replaceService(service);
      toast.error(UNEXPECTED_ERROR);
    } finally {
      setPendingPublish((current) => {
        const next = new Set(current);
        next.delete(service.id);
        return next;
      });
    }
  }

  if (services.length === 0) {
    return (
      <Empty className="border">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <LayersIcon />
          </EmptyMedia>
          <EmptyTitle>No services yet</EmptyTitle>
          <EmptyDescription>
            Add your first service. It stays a draft until you publish it.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Link href="/admin/services/new" className={cn(buttonVariants(), 'no-underline')}>
            <PlusIcon aria-hidden="true" />
            New service
          </Link>
        </EmptyContent>
      </Empty>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="flex items-center gap-2 text-small text-muted-foreground" aria-live="polite">
        {isSavingOrder ? (
          <>
            <Loader2Icon className="size-4 animate-spin" aria-hidden="true" />
            Saving order...
          </>
        ) : (
          <>
            <GripVerticalIcon className="size-4" aria-hidden="true" />
            Drag the handle to change the order services appear on the website.
          </>
        )}
      </p>

      <div className="rounded-lg border bg-card">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToParentElement]}
          onDragEnd={handleDragEnd}
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <span className="sr-only">Reorder</span>
                </TableHead>
                <TableHead>Service</TableHead>
                <TableHead className="w-20 sm:w-44">Status</TableHead>
                <TableHead className="hidden w-36 md:table-cell">Last updated</TableHead>
                <TableHead className="w-20 text-right sm:w-28">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              <SortableContext
                items={services.map((service) => service.id)}
                strategy={verticalListSortingStrategy}
              >
                {services.map((service, index) => (
                  <ServiceRow
                    key={service.id}
                    service={service}
                    position={index + 1}
                    dragDisabled={isSavingOrder}
                    publishPending={pendingPublish.has(service.id)}
                    onPublishedChange={(value) => handlePublishedChange(service, value)}
                    onDelete={() => setDeleteTarget(service)}
                  />
                ))}
              </SortableContext>
            </TableBody>
          </Table>
        </DndContext>
      </div>

      <DeleteServiceDialog
        service={deleteTarget}
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onDeleted={(id) => setServices((current) => current.filter((service) => service.id !== id))}
      />
    </div>
  );
}

function ServiceRow({
  service,
  position,
  dragDisabled,
  publishPending,
  onPublishedChange,
  onDelete,
}: {
  service: AdminService;
  position: number;
  dragDisabled: boolean;
  publishPending: boolean;
  onPublishedChange: (isPublished: boolean) => void;
  onDelete: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: service.id,
    disabled: dragDisabled,
  });

  const editHref = `/admin/services/${service.id}`;
  const switchId = `published-${service.id}`;

  return (
    <TableRow
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && 'relative z-10 bg-muted shadow-card')}
    >
      <TableCell className="pr-0">
        <button
          type="button"
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label={`Reorder ${service.title}, position ${position}`}
          className="grid size-8 cursor-grab touch-none place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50"
        >
          <GripVerticalIcon className="size-4" aria-hidden="true" />
        </button>
      </TableCell>

      <TableCell className="max-w-0 min-w-44">
        <div className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-md bg-brand-subtle text-brand-subtle-foreground">
            <Icon name={service.icon} className="size-4" />
          </span>
          <div className="flex min-w-0 flex-col">
            <Link
              href={editHref}
              className="truncate font-medium text-foreground no-underline hover:underline"
            >
              {service.title}
            </Link>
            <span className="truncate font-mono text-xs text-muted-foreground">
              /services/{service.slug}
            </span>
          </div>
        </div>
      </TableCell>

      <TableCell>
        <div className="flex items-center gap-3">
          <Switch
            id={switchId}
            checked={service.isPublished}
            disabled={publishPending}
            onCheckedChange={onPublishedChange}
            aria-label={`Published: ${service.title}`}
          />
          <ServiceStatusBadge isPublished={service.isPublished} className="hidden sm:inline-flex" />
        </div>
      </TableCell>

      <TableCell className="hidden text-small text-muted-foreground md:table-cell">
        <DateText value={service.updatedAt} variant="relative" />
      </TableCell>

      <TableCell>
        <div className="flex items-center justify-end gap-1">
          <Link
            href={editHref}
            className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'no-underline')}
          >
            <PencilIcon aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Edit</span>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8" />}>
              <MoreHorizontalIcon aria-hidden="true" />
              <span className="sr-only">More actions for {service.title}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                disabled={!service.isPublished}
                render={
                  <a
                    href={`/services/${service.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="no-underline"
                  />
                }
              >
                <ExternalLinkIcon aria-hidden="true" />
                {service.isPublished ? 'View on site' : 'Not on site (draft)'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={onDelete}>
                <Trash2Icon aria-hidden="true" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </TableRow>
  );
}
