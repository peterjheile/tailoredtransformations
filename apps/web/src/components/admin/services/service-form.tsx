'use client';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { CircleAlertIcon, ExternalLinkIcon, Loader2Icon, Trash2Icon } from 'lucide-react';
import { toast } from 'sonner';
import { createServiceAction, updateServiceAction } from '@/lib/actions/admin-services';
import { failureMessage, UNEXPECTED_ERROR } from '@/lib/admin/feedback';
import type { AdminService } from '@/lib/types/admin-service';
import type { IconName } from '@/content/types';
import { Icon } from '@/components/website/icon';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { DateText } from '@/components/admin/date-text';
import { ServiceStatusBadge } from '@/components/admin/status-badge';
import { DeleteServiceDialog } from './delete-service-dialog';
import { FormatListEditor, StepListEditor, TextListEditor } from './list-editors';
import { IMAGE_UPLOAD_AVAILABLE, ServiceImageField } from './service-image-field';
import {
  limits,
  serviceIconOptions,
  slugify,
  snapshot,
  toCreateInput,
  toFormValues,
  toUpdateInput,
  validate,
  type FormErrors,
  type ServiceFormValues,
} from './service-form-model';
import { cn } from '@/lib/utils';

type TextFieldName = {
  [K in keyof ServiceFormValues]: ServiceFormValues[K] extends string ? K : never;
}[keyof ServiceFormValues];

/**
 * Create and edit form for a service. Everything saves through the existing
 * server actions in one go. The slug can only be chosen on create (the
 * update type leaves it out), so on edit it is shown read-only.
 */
export function ServiceForm({ service }: { service?: AdminService }) {
  const mode = service ? 'edit' : 'create';
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<ServiceFormValues>(() => toFormValues(service));
  const [savedSnapshot, setSavedSnapshot] = useState(() => snapshot(toFormValues(service)));
  const [current, setCurrent] = useState(service);
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState('');
  const [slugTouched, setSlugTouched] = useState(Boolean(service));
  const [submitCount, setSubmitCount] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isDirty = useMemo(() => snapshot(values) !== savedSnapshot, [values, savedSnapshot]);

  // Warn before closing the tab with unsaved edits.
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  // After a failed submit, move focus to the first field that needs attention.
  useEffect(() => {
    if (submitCount === 0) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [submitCount]);

  function set<K extends keyof ServiceFormValues>(key: K, value: ServiceFormValues[K]) {
    setValues((previous) => {
      const next = { ...previous, [key]: value };
      // Suggest a slug from the title until the admin edits the slug themselves.
      if (key === 'title' && mode === 'create' && !slugTouched)
        next.slug = slugify(value as string);
      return next;
    });
    if (errors[key as string]) {
      setErrors((previous) => {
        const next = { ...previous };

        delete next[key as string];

        return next;
      });
    }
  }

  function text(name: TextFieldName) {
    return {
      id: name,
      name,
      value: values[name],
      'aria-invalid': errors[name] ? true : undefined,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
        set(name, event.target.value),
    };
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');

    const found = validate(values, mode);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setFormError('Some fields need attention.');
      setSubmitCount((count) => count + 1);
      return;
    }

    startTransition(async () => {
      try {
        // PENDING INTEGRATION: image upload.
        // When the upload endpoint exists and values.image.kind === 'selected':
        //   const uploaded = await uploadServiceImage(values.image.file); // -> { src, width, height }
        //   image = { ...uploaded, alt: values.imageAlt.trim() };
        // and pass it as `image` in the create / update input below.
        const pendingFile = values.image.kind === 'selected' && !IMAGE_UPLOAD_AVAILABLE;

        const result =
          mode === 'create'
            ? await createServiceAction(toCreateInput(values))
            : await updateServiceAction(service!.id, toUpdateInput(values, current!));

        if (!result.success) {
          if (result.code === 'CONFLICT' && mode === 'create') {
            setErrors({ slug: failureMessage(result) || 'Another service already uses this URL.' });
          }
          setFormError(failureMessage(result));
          setSubmitCount((count) => count + 1);
          return;
        }

        if (pendingFile) {
          toast.warning(
            'Saved. The new image was not uploaded: image upload is not connected yet.',
          );
        } else {
          toast.success(mode === 'create' ? `Created "${result.data.title}".` : 'Changes saved.');
        }

        if (mode === 'create') {
          setSavedSnapshot(snapshot(values));
          router.push(`/admin/services/${result.data.id}`);
          return;
        }

        // Reload the form from what the server stored, so it is clean again
        // (a pending, un-uploaded file is dropped; the toast above says so).
        const fresh = toFormValues(result.data);
        setCurrent(result.data);
        setValues(fresh);
        setSavedSnapshot(snapshot(fresh));
        router.refresh();
      } catch {
        setFormError(UNEXPECTED_ERROR);
      }
    });
  }

  const seoTitleLength = values.seoTitle.trim().length;
  const seoDescriptionLength = values.seoDescription.trim().length;

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      {formError && (
        <Alert variant="destructive">
          <CircleAlertIcon aria-hidden="true" />
          <AlertTitle>{mode === 'create' ? 'Service not created' : 'Changes not saved'}</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {/* Main column */}
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Basics</CardTitle>
              <CardDescription>The name, address and introduction of the service.</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={errors.title ? true : undefined}>
                  <FieldLabel htmlFor="title">Title</FieldLabel>
                  <Input {...text('title')} placeholder="e.g. Board Advisory & Governance" />
                  {errors.title && <FieldError>{errors.title}</FieldError>}
                </Field>

                <div className="grid gap-6 sm:grid-cols-2">
                  <Field data-invalid={errors.shortTitle ? true : undefined}>
                    <FieldLabel htmlFor="shortTitle">Short title</FieldLabel>
                    <Input {...text('shortTitle')} placeholder="e.g. Board advisory" />
                    <FieldDescription>For breadcrumbs and “Talk to Rod about …”.</FieldDescription>
                    {errors.shortTitle && <FieldError>{errors.shortTitle}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="icon">Icon</FieldLabel>
                    <Select
                      items={serviceIconOptions}
                      value={values.icon}
                      onValueChange={(value) => value && set('icon', value as IconName)}
                    >
                      <SelectTrigger id="icon" className="w-full">
                        <SelectValue>
                          {(value: IconName) => (
                            <>
                              <Icon name={value} className="size-4" />
                              {serviceIconOptions.find((option) => option.value === value)?.label}
                            </>
                          )}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {serviceIconOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            <Icon name={option.value} className="size-4" />
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>

                <Field data-invalid={errors.slug ? true : undefined}>
                  <FieldLabel htmlFor="slug">URL</FieldLabel>
                  {mode === 'create' ? (
                    <>
                      <div className="flex items-center rounded-md border border-input shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 has-[[aria-invalid=true]]:border-destructive">
                        <span className="pl-3 font-mono text-small text-muted-foreground select-none">
                          /services/
                        </span>
                        <input
                          {...text('slug')}
                          onChange={(event) => {
                            setSlugTouched(true);
                            set('slug', event.target.value.toLowerCase());
                          }}
                          onBlur={() => set('slug', slugify(values.slug))}
                          autoComplete="off"
                          spellCheck={false}
                          className="h-9 min-w-0 flex-1 bg-transparent pr-3 font-mono text-small outline-none"
                        />
                      </div>
                      <FieldDescription>
                        Filled in from the title. It cannot be changed after the service is created.
                      </FieldDescription>
                    </>
                  ) : (
                    <>
                      <Input
                        id="slug"
                        value={`/services/${values.slug}`}
                        readOnly
                        disabled
                        className="font-mono"
                      />
                      <FieldDescription>
                        The URL is fixed once a service exists, so links to it keep working.
                      </FieldDescription>
                    </>
                  )}
                  {errors.slug && <FieldError>{errors.slug}</FieldError>}
                </Field>

                <Field data-invalid={errors.tagline ? true : undefined}>
                  <FieldLabel htmlFor="tagline">Tagline</FieldLabel>
                  <Input
                    {...text('tagline')}
                    placeholder="e.g. Helping boards govern with clarity and confidence."
                  />
                  <FieldDescription>
                    One-line promise under the title and on cards.
                  </FieldDescription>
                  {errors.tagline && <FieldError>{errors.tagline}</FieldError>}
                </Field>

                <Field data-invalid={errors.summary ? true : undefined}>
                  <FieldLabel htmlFor="summary">Summary</FieldLabel>
                  <Textarea {...text('summary')} rows={4} />
                  <FieldDescription>
                    Two or three sentences introducing the service.
                  </FieldDescription>
                  {errors.summary && <FieldError>{errors.summary}</FieldError>}
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Card and fit</CardTitle>
              <CardDescription>
                How the service is introduced on the home page and in the /services fit guide.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={errors.audience ? true : undefined}>
                  <FieldLabel htmlFor="audience">Who it is for</FieldLabel>
                  <Textarea {...text('audience')} rows={2} />
                  <FieldDescription>One sentence, shown on the home page card.</FieldDescription>
                  {errors.audience && <FieldError>{errors.audience}</FieldError>}
                </Field>
                <Field data-invalid={errors.fit ? true : undefined}>
                  <FieldLabel htmlFor="fit">Fit line</FieldLabel>
                  <Textarea {...text('fit')} rows={2} />
                  <FieldDescription>Completes “If you need …” in the fit guide.</FieldDescription>
                  {errors.fit && <FieldError>{errors.fit}</FieldError>}
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Page content</CardTitle>
              <CardDescription>
                The sections of the service page. Empty rows are ignored when you save.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <TextListEditor
                  id="needs"
                  legend="Needs"
                  description="Problems or needs the service addresses."
                  rows={values.needs}
                  onChange={(rows) => set('needs', rows)}
                  addLabel="Add need"
                  error={errors.needs}
                />
                <FieldSeparator />
                <StepListEditor
                  rows={values.approach}
                  onChange={(rows) => set('approach', rows)}
                  errors={errors}
                />
                <FieldSeparator />
                <div className="flex flex-col gap-4">
                  <Field data-invalid={errors.offeringsHeading ? true : undefined}>
                    <FieldLabel htmlFor="offeringsHeading">Offerings heading</FieldLabel>
                    <Input {...text('offeringsHeading')} placeholder="e.g. Services include" />
                    <FieldDescription>
                      For example “Services include” or “Speaking topics”.
                    </FieldDescription>
                    {errors.offeringsHeading && <FieldError>{errors.offeringsHeading}</FieldError>}
                  </Field>
                  <TextListEditor
                    id="offerings"
                    legend="Offerings"
                    rows={values.offerings}
                    onChange={(rows) => set('offerings', rows)}
                    addLabel="Add offering"
                    error={errors.offerings}
                  />
                </div>
                <FieldSeparator />
                <FormatListEditor
                  rows={values.formats}
                  onChange={(rows) => set('formats', rows)}
                  errors={errors}
                />
                <FieldSeparator />
                <TextListEditor
                  id="idealClients"
                  legend="Ideal clients"
                  description="Shown as chips, so keep each one short."
                  rows={values.idealClients}
                  onChange={(rows) => set('idealClients', rows)}
                  placeholder="Founder-led companies"
                  addLabel="Add client type"
                  error={errors.idealClients}
                />
                <FieldSeparator />
                <TextListEditor
                  id="outcomes"
                  legend="Outcomes"
                  description="What clients can expect at the end."
                  rows={values.outcomes}
                  onChange={(rows) => set('outcomes', rows)}
                  addLabel="Add outcome"
                  error={errors.outcomes}
                />
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Search and sharing</CardTitle>
              <CardDescription>
                The page title and description search engines and link previews show.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={errors.seoTitle ? true : undefined}>
                  <div className="flex items-baseline justify-between gap-2">
                    <FieldLabel htmlFor="seoTitle">Page title</FieldLabel>
                    <CharCount length={seoTitleLength} max={limits.seoTitle} />
                  </div>
                  <Input
                    {...text('seoTitle')}
                    placeholder="e.g. Board Advisory & Governance | Tailored Transformations"
                  />
                  {errors.seoTitle && <FieldError>{errors.seoTitle}</FieldError>}
                </Field>
                <Field data-invalid={errors.seoDescription ? true : undefined}>
                  <div className="flex items-baseline justify-between gap-2">
                    <FieldLabel htmlFor="seoDescription">Meta description</FieldLabel>
                    <CharCount length={seoDescriptionLength} max={limits.seoDescription} />
                  </div>
                  <Textarea {...text('seoDescription')} rows={3} />
                  <FieldDescription>
                    Search engines usually cut titles after about 60 characters and descriptions
                    after about 160.
                  </FieldDescription>
                  {errors.seoDescription && <FieldError>{errors.seoDescription}</FieldError>}
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-6 lg:sticky lg:top-20">
          <Card>
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Field orientation="horizontal">
                <FieldContent>
                  <FieldLabel htmlFor="isPublished">Published</FieldLabel>
                  <FieldDescription>
                    {values.isPublished
                      ? 'Visible on the website after saving.'
                      : 'Saved as a draft. Only admins can see it.'}
                  </FieldDescription>
                </FieldContent>
                <Switch
                  id="isPublished"
                  checked={values.isPublished}
                  onCheckedChange={(checked) => set('isPublished', checked)}
                />
              </Field>

              {current && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t pt-4 text-small">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="justify-self-end">
                    <ServiceStatusBadge isPublished={current.isPublished} />
                  </dd>
                  <dt className="text-muted-foreground">Created</dt>
                  <dd className="justify-self-end">
                    <DateText value={current.createdAt} />
                  </dd>
                  <dt className="text-muted-foreground">Last saved</dt>
                  <dd className="justify-self-end">
                    <DateText value={current.updatedAt} variant="relative" />
                  </dd>
                </dl>
              )}

              {current?.isPublished && (
                <a
                  href={`/services/${current.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'no-underline')}
                >
                  <ExternalLinkIcon aria-hidden="true" />
                  View on site
                </a>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Image</CardTitle>
              <CardDescription>
                Optional photo inside the service’s swatch on /services. Without one, the woven
                pattern shows.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ServiceImageField
                value={values.image}
                original={current?.image}
                alt={values.imageAlt}
                altError={errors.imageAlt}
                onChange={(image) => set('image', image)}
                onAltChange={(alt) => set('imageAlt', alt)}
              />
            </CardContent>
          </Card>

          {current && (
            <Card className="border-destructive/30">
              <CardHeader>
                <CardTitle>Delete service</CardTitle>
                <CardDescription>Removes the service and its page for good.</CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2Icon aria-hidden="true" />
                  Delete service
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Save bar: stays at the bottom of the screen while editing */}
      <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:-mx-8 md:px-8">
        <div className="flex items-center justify-between gap-3">
          <p
            className={cn('text-small', isDirty ? 'text-foreground' : 'text-muted-foreground')}
            aria-live="polite"
          >
            {isPending
              ? 'Saving...'
              : isDirty
                ? 'You have unsaved changes.'
                : mode === 'create'
                  ? 'New service'
                  : 'All changes saved.'}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push('/admin/services')}
              disabled={isPending}
            >
              {isDirty ? 'Cancel' : 'Back'}
            </Button>
            <Button type="submit" disabled={isPending || (mode === 'edit' && !isDirty)}>
              {isPending && <Loader2Icon className="animate-spin" aria-hidden="true" />}
              {mode === 'create'
                ? isPending
                  ? 'Creating...'
                  : 'Create service'
                : isPending
                  ? 'Saving...'
                  : 'Save changes'}
            </Button>
          </div>
        </div>
      </div>

      {current && (
        <DeleteServiceDialog
          service={current}
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          onDeleted={() => {
            setSavedSnapshot(snapshot(values));
            router.push('/admin/services');
          }}
        />
      )}
    </form>
  );
}

function CharCount({ length, max }: { length: number; max: number }) {
  const over = length > max;
  return (
    <span className={cn('text-xs tabular-nums', over ? 'text-warning' : 'text-muted-foreground')}>
      {length} / {max}
      {over && <span className="sr-only"> (longer than recommended)</span>}
    </span>
  );
}
