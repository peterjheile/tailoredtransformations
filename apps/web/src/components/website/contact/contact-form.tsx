'use client';

import {
  startTransition,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CircleAlert, Clock, Loader2, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { type ContactPageContent, fill } from '@/content/contact';
import { duration, ease } from '@/lib/motion';
import {
  emptyInquiry,
  HONEYPOT_FIELD,
  inquiryFieldNames,
  inquiryLimits,
  STARTED_AT_FIELD,
  validateInquiry,
  type InquiryAction,
  type InquiryErrors,
  type InquiryField,
  type InquiryState,
  type InquiryValues,
} from '@/lib/inquiry-schema';
import { cn } from '@/lib/utils';
import { Icon } from '../icon';
import { FormSuccess } from './form-success';
import { ServicePicker, type ServiceOption } from './service-picker';

type Props = {
  /** The server action (submitInquiry). Passed in so the form never imports server code. */
  action: InquiryAction;
  services: ServiceOption[];
  content: ContactPageContent['form'];
  success: ContactPageContent['success'];
  /** Public email, offered in the error messages as a fallback. */
  email: string;
  numberPrefix: string;
};

type Banner = { kind: 'invalid' | 'rate-limited' | 'unavailable'; key: number } | null;

const fieldInput =
  'h-12 rounded-lg bg-background px-4 text-body shadow-none md:text-body transition-[border-color,box-shadow] duration-(--duration-fast)';

const noSubscribe = () => () => {};

/** `?service=slug` from the URL, read in the browser so the page itself stays static. */
function useServiceFromUrl(slugs: string[]) {
  const search = useSyncExternalStore(
    noSubscribe,
    () => window.location.search,
    () => '',
  );
  const slug = new URLSearchParams(search).get('service') ?? '';
  return slugs.includes(slug) ? slug : '';
}

/**
 * The inquiry form. Native <form> + server action, so it also works before
 * JavaScript loads. With JavaScript, every field is checked as the visitor
 * goes (same rules as the server), errors are listed in a summary that takes
 * focus, and the card turns into a thank-you note on success.
 */
export function ContactForm({ action, services, content, success, email, numberPrefix }: Props) {
  const [state, formAction, pending] = useActionState(action, { status: 'idle' } as InquiryState);
  const uid = useId();
  const id = (field: string) => `${uid}-${field}`;
  const slugs = services.map((s) => s.slug);
  const fromUrl = useServiceFromUrl(slugs);

  const [values, setValues] = useState<InquiryValues>(() =>
    'values' in state ? state.values : emptyInquiry,
  );
  const [errors, setErrors] = useState<InquiryErrors>({});
  const [touched, setTouched] = useState<Partial<Record<InquiryField, boolean>>>({});
  const [banner, setBanner] = useState<Banner>(null);
  const [bannerCount, setBannerCount] = useState(0);
  function showBanner(kind: NonNullable<Banner>['kind'] | null) {
    setBannerCount(bannerCount + 1);
    setBanner(kind ? { kind, key: bannerCount + 1 } : null);
  }
  const [dismissed, setDismissed] = useState<InquiryState | null>(null);

  // When the server answers, take its errors and banner (derived during render, not in an effect).
  const [seen, setSeen] = useState(state);
  if (state !== seen) {
    setSeen(state);
    if (state.status === 'invalid') setErrors(state.errors);
    showBanner(state.status === 'idle' || state.status === 'success' ? null : state.status);
  }

  const service = values.service || fromUrl;
  const showSuccess = state.status === 'success' && state !== dismissed;

  const bannerRef = useRef<HTMLDivElement>(null);

  // Move focus to the summary so screen readers and keyboards land on it.
  useEffect(() => {
    if (banner) bannerRef.current?.focus();
  }, [banner]);

  function check(next: InquiryValues, fields: InquiryField[]) {
    const result = validateInquiry({ ...next, service: next.service || fromUrl }, slugs);
    const found = result.success ? {} : result.errors;
    setErrors((current) => {
      const merged = { ...current };
      for (const field of fields) merged[field] = found[field];
      return merged;
    });
  }

  function update(field: InquiryField, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    // Re-check while typing only once a field has shown an error, so nobody is scolded mid-word.
    const recheck = inquiryFieldNames.filter(
      (f) => errors[f] && (f === field || (field === 'contactMethod' && f === 'phone')),
    );
    if (field === 'contactMethod' && touched.phone) recheck.push('phone');
    if (recheck.length) check(next, recheck);
  }

  function blur(field: InquiryField) {
    setTouched((t) => ({ ...t, [field]: true }));
    if (values[field] !== '' || errors[field]) check(values, [field]);
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    // With JavaScript we always submit ourselves; the native action is the no-JS fallback.
    event.preventDefault();
    if (pending) return;
    const result = validateInquiry({ ...values, service }, slugs);
    if (!result.success) {
      setErrors(result.errors);
      setTouched(Object.fromEntries(inquiryFieldNames.map((f) => [f, true])));
      showBanner('invalid');
      return;
    }
    setErrors({});
    setBanner(null);
    const data = new FormData(event.currentTarget);
    startTransition(() => formAction(data));
  }

  function startOver() {
    setDismissed(state);
    setValues(emptyInquiry);
    setErrors({});
    setTouched({});
    setBanner(null);
  }

  const errorList = inquiryFieldNames.filter((f) => errors[f]);
  const labelFor: Record<InquiryField, string> = {
    name: content.fields.name.label,
    email: content.fields.email.label,
    phone: content.fields.phone.label,
    organization: content.fields.organization.label,
    service: content.fields.service.label,
    message: content.fields.message.label,
    contactMethod: content.fields.contactMethod.label,
    consent: content.fields.consent.linkText,
  };
  const anchorFor = (f: InquiryField) =>
    f === 'service' ? id('service-0') : f === 'contactMethod' ? id('contactMethod-email') : id(f);
  const err = (f: InquiryField) => errors[f];
  const describe = (f: InquiryField, ...extra: (string | false | undefined)[]) =>
    [err(f) && id(`${f}-error`), ...extra].filter(Boolean).join(' ') || undefined;

  const prompt = Object.hasOwn(content.prompts, service)
    ? content.prompts[service]
    : content.prompts.default;
  const messageLength = values.message.trim().length;

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        {showSuccess && state.status === 'success' ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: duration.slow, ease: ease.brand }}
          >
            <FormSuccess
              content={success}
              name={state.name}
              email={state.email}
              onAgain={startOver}
            />
          </motion.div>
        ) : (
          <motion.form
            key="form"
            action={formAction}
            onSubmit={onSubmit}
            noValidate
            aria-busy={pending}
            aria-labelledby={id('title')}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: duration.slow, ease: ease.brand }}
            className="flex flex-col gap-10"
          >
            <header className="flex flex-col gap-2">
              <h2 id={id('title')} className="text-h2">
                {content.title}
              </h2>
              <p className="text-small text-muted-foreground">{content.intro}</p>
            </header>

            <AnimatePresence initial={false}>
              {banner && (
                <motion.div
                  key={banner.key}
                  ref={bannerRef}
                  tabIndex={-1}
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: duration.base, ease: ease.brand }}
                  className="overflow-hidden rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <StatusBanner
                    banner={banner}
                    content={content}
                    email={email}
                    items={errorList.map((f) => ({
                      target: anchorFor(f),
                      label: labelFor[f],
                      message: errors[f]!,
                    }))}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Spam traps: invisible to people, tempting to bots. */}
            <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
              <label>
                Website
                <input
                  type="text"
                  name={HONEYPOT_FIELD}
                  tabIndex={-1}
                  autoComplete="off"
                  defaultValue=""
                />
              </label>
            </div>
            <input
              type="hidden"
              name={STARTED_AT_FIELD}
              // No value prop: React must not manage (and reset) this one.
              // Marks when the form appeared, for the server's "too fast to be human" check.
              ref={(el) => {
                if (el && !el.value) el.value = String(Date.now());
              }}
            />

            {/* 01 About you */}
            <FieldSet className="gap-5">
              <Legend number="01">{content.sections.you}</Legend>
              <FieldGroup className="grid gap-5 sm:grid-cols-2">
                <TextField
                  id={id('name')}
                  name="name"
                  label={content.fields.name.label}
                  placeholder={content.fields.name.placeholder}
                  autoComplete="name"
                  value={values.name}
                  error={err('name')}
                  describedBy={describe('name')}
                  maxLength={inquiryLimits.name + 20}
                  onChange={(v) => update('name', v)}
                  onBlur={() => blur('name')}
                />
                <TextField
                  id={id('email')}
                  name="email"
                  type="email"
                  inputMode="email"
                  label={content.fields.email.label}
                  placeholder={content.fields.email.placeholder}
                  autoComplete="email"
                  value={values.email}
                  error={err('email')}
                  describedBy={describe('email')}
                  onChange={(v) => update('email', v)}
                  onBlur={() => blur('email')}
                />
                <TextField
                  id={id('phone')}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  label={content.fields.phone.label}
                  optional={values.contactMethod === 'phone' ? undefined : content.optional}
                  placeholder={content.fields.phone.placeholder}
                  autoComplete="tel"
                  value={values.phone}
                  error={err('phone')}
                  describedBy={describe('phone')}
                  onChange={(v) => update('phone', v)}
                  onBlur={() => blur('phone')}
                />
                <TextField
                  id={id('organization')}
                  name="organization"
                  label={content.fields.organization.label}
                  optional={content.optional}
                  placeholder={content.fields.organization.placeholder}
                  autoComplete="organization"
                  value={values.organization}
                  error={err('organization')}
                  describedBy={describe('organization')}
                  onChange={(v) => update('organization', v)}
                  onBlur={() => blur('organization')}
                />
              </FieldGroup>
            </FieldSet>

            {/* 02 What brings you here */}
            <FieldSet className="gap-4">
              <Legend number="02" id={id('service-legend')}>
                {content.sections.need}
              </Legend>
              <div className="flex flex-col gap-1.5">
                <p className="flex flex-wrap items-baseline gap-x-2 text-small font-semibold">
                  {content.fields.service.label}
                  <OptionalTag>{content.optional}</OptionalTag>
                </p>
                <FieldDescription id={id('service-hint')}>
                  {fromUrl && !values.service
                    ? content.fields.service.preselected
                    : content.fields.service.hint}
                </FieldDescription>
              </div>
              <ServicePicker
                name="service"
                options={services}
                value={service}
                onChange={(v) => update('service', v)}
                notSureLabel={content.fields.service.notSure}
                notSureNote={content.fields.service.notSureNote}
                numberPrefix={numberPrefix}
                invalid={!!err('service')}
                labelledBy={id('service-legend')}
                describedBy={describe('service', id('service-hint'))}
                firstId={id('service-0')}
              />
              {err('service') && <ErrorText id={id('service-error')}>{err('service')}</ErrorText>}
            </FieldSet>

            {/* 03 Your message */}
            <FieldSet className="gap-5">
              <Legend number="03">{content.sections.message}</Legend>
              <Field data-invalid={!!err('message') || undefined} className="gap-2">
                <FieldLabel htmlFor={id('message')} className="text-small font-semibold">
                  {content.fields.message.label}
                </FieldLabel>
                <Textarea
                  id={id('message')}
                  name="message"
                  rows={6}
                  value={values.message}
                  placeholder={content.fields.message.placeholder}
                  aria-invalid={!!err('message') || undefined}
                  aria-describedby={describe('message', id('message-prompt'), id('message-count'))}
                  aria-required="true"
                  onChange={(e) => update('message', e.target.value)}
                  onBlur={() => blur('message')}
                  className={cn(
                    fieldInput,
                    'field-sizing-fixed h-auto min-h-44 resize-y py-3 leading-relaxed',
                  )}
                />
                <div className="flex items-start justify-between gap-4">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={prompt}
                      id={id('message-prompt')}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: duration.base, ease: ease.brand }}
                      className="text-small text-muted-foreground"
                    >
                      {prompt}
                    </motion.p>
                  </AnimatePresence>
                  <p
                    id={id('message-count')}
                    className={cn(
                      'shrink-0 pt-0.5 font-mono text-eyebrow font-normal tabular-nums',
                      messageLength > inquiryLimits.messageMax
                        ? 'text-destructive'
                        : messageLength > inquiryLimits.messageMax * 0.9
                          ? 'text-warning'
                          : 'text-muted-foreground',
                    )}
                  >
                    {fill(content.fields.message.counter, {
                      count: messageLength,
                      max: inquiryLimits.messageMax,
                    })}
                  </p>
                </div>
                {err('message') && <ErrorText id={id('message-error')}>{err('message')}</ErrorText>}
              </Field>

              <ContactMethod
                idFor={(m) => id(`contactMethod-${m}`)}
                content={content.fields.contactMethod}
                value={values.contactMethod}
                onChange={(v) => update('contactMethod', v)}
              />
            </FieldSet>

            {/* consent + send */}
            <div className="flex flex-col gap-6 border-t border-dashed border-border pt-8">
              <Field
                orientation="horizontal"
                data-invalid={!!err('consent') || undefined}
                className="items-start gap-3"
              >
                <Checkbox
                  id={id('consent')}
                  name="consent"
                  value="on"
                  checked={values.consent === 'on'}
                  onCheckedChange={(checked) => update('consent', checked === true ? 'on' : '')}
                  aria-invalid={!!err('consent') || undefined}
                  aria-describedby={describe('consent')}
                  aria-required="true"
                  className="mt-0.5 size-5 rounded-md"
                />
                <div className="flex flex-col gap-1.5">
                  <FieldLabel
                    htmlFor={id('consent')}
                    className="block text-small leading-normal font-normal text-muted-foreground"
                  >
                    {content.fields.consent.label}{' '}
                    <Link
                      href={content.fields.consent.href}
                      className="font-semibold text-brand underline"
                    >
                      {content.fields.consent.linkText}
                    </Link>
                    .
                  </FieldLabel>
                  {err('consent') && (
                    <ErrorText id={id('consent-error')}>{err('consent')}</ErrorText>
                  )}
                </div>
              </Field>

              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                <Button
                  type="submit"
                  size="lg"
                  aria-disabled={pending || undefined}
                  className="group h-12 rounded-full px-7 text-body font-semibold"
                >
                  {pending ? (
                    <>
                      <Loader2 aria-hidden="true" className="animate-spin" />
                      {content.submitting}
                    </>
                  ) : (
                    <>
                      {content.submit}
                      <ArrowRight
                        aria-hidden="true"
                        className="transition-transform duration-(--duration-base) ease-brand group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </Button>
                <p className="flex max-w-xs items-start gap-2 text-small text-muted-foreground">
                  <Lock aria-hidden="true" className="mt-1 size-3.5 shrink-0" />
                  {content.reassurance}
                </p>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Legend({
  number,
  id,
  children,
}: {
  number: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <FieldLegend id={id} className="mb-5 flex w-full items-center gap-3">
      <span className="font-display text-h4 leading-none font-normal text-brand italic">
        {number}
      </span>
      <span className="text-eyebrow text-foreground uppercase">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-border" />
    </FieldLegend>
  );
}

function OptionalTag({ children }: { children: React.ReactNode }) {
  return <span className="text-small font-normal text-muted-foreground">({children})</span>;
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <FieldError id={id} className="flex items-start gap-1.5 text-small">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </FieldError>
  );
}

type TextFieldProps = Omit<React.ComponentProps<'input'>, 'onChange' | 'onBlur'> & {
  id: string;
  label: string;
  optional?: string;
  value: string;
  error?: string;
  describedBy?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
};

function TextField({
  id,
  label,
  optional,
  value,
  error,
  describedBy,
  onChange,
  onBlur,
  ...input
}: TextFieldProps) {
  return (
    <Field data-invalid={!!error || undefined} className="gap-2">
      <FieldLabel
        htmlFor={id}
        className="flex-wrap items-baseline gap-x-2 text-small font-semibold"
      >
        {label}
        {optional && <OptionalTag>{optional}</OptionalTag>}
      </FieldLabel>
      <Input
        id={id}
        value={value}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
        aria-required={optional ? undefined : true}
        onChange={(e) => onChange(e.target.value)}
        onBlur={onBlur}
        className={fieldInput}
        {...input}
      />
      {error && <ErrorText id={`${id}-error`}>{error}</ErrorText>}
    </Field>
  );
}

function ContactMethod({
  idFor,
  content,
  value,
  onChange,
}: {
  idFor: (method: 'email' | 'phone') => string;
  content: ContactPageContent['form']['fields']['contactMethod'];
  value: string;
  onChange: (value: 'email' | 'phone') => void;
}) {
  const methods = [
    { value: 'email', icon: 'mail' },
    { value: 'phone', icon: 'phone' },
  ] as const;
  return (
    <div
      role="radiogroup"
      aria-labelledby={`${idFor('email')}-label`}
      className="flex flex-wrap items-center gap-x-4 gap-y-2"
    >
      <span id={`${idFor('email')}-label`} className="text-small font-semibold">
        {content.label}
      </span>
      <span className="inline-flex rounded-full border border-border bg-background p-1">
        {methods.map((m) => (
          <label
            key={m.value}
            className={cn(
              'relative inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-1.5 text-small font-semibold text-muted-foreground',
              'transition-colors duration-(--duration-base) ease-brand hover:text-foreground',
              'has-checked:text-primary-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring',
            )}
          >
            <input
              id={idFor(m.value)}
              type="radio"
              name="contactMethod"
              value={m.value}
              checked={value === m.value}
              onChange={() => onChange(m.value)}
              className="sr-only"
            />
            {value === m.value && (
              <motion.span
                layoutId="contact-method-pill"
                aria-hidden="true"
                className="absolute inset-0 -z-0 rounded-full bg-primary"
                transition={{ duration: duration.base, ease: ease.brand }}
              />
            )}
            <span className="relative flex items-center gap-2">
              <Icon name={m.icon} className="size-3.5" />
              {content.options[m.value]}
            </span>
          </label>
        ))}
      </span>
    </div>
  );
}

function StatusBanner({
  banner,
  content,
  email,
  items,
}: {
  banner: NonNullable<Banner>;
  content: ContactPageContent['form'];
  email: string;
  items: { target: string; label: string; message: string }[];
}) {
  const tone = banner.kind === 'rate-limited' ? 'warning' : 'destructive';
  const text =
    banner.kind === 'invalid'
      ? content.status.invalid
      : banner.kind === 'rate-limited'
        ? content.status.rateLimited
        : content.status.unavailable;
  const StatusIcon = banner.kind === 'rate-limited' ? Clock : CircleAlert;
  return (
    <div
      className={cn(
        'flex gap-3 rounded-xl border p-4 sm:p-5',
        tone === 'warning'
          ? 'border-warning/40 bg-warning/8'
          : 'border-destructive/35 bg-destructive/6',
      )}
    >
      <StatusIcon
        aria-hidden="true"
        className={cn(
          'mt-0.5 size-5 shrink-0',
          tone === 'warning' ? 'text-warning' : 'text-destructive',
        )}
      />
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-foreground">{text.title}</p>
        <p className="text-small text-muted-foreground">
          {fill(text.body, { email })
            .split(email)
            .map((part, i, parts) => (
              <span key={i}>
                {part}
                {i < parts.length - 1 && (
                  <a href={`mailto:${email}`} className="font-semibold text-foreground underline">
                    {email}
                  </a>
                )}
              </span>
            ))}
        </p>
        {banner.kind === 'invalid' && items.length > 0 && (
          <ul className="mt-2 flex flex-col gap-1 text-small">
            {items.map((item) => (
              <li key={item.target}>
                <a
                  href={`#${item.target}`}
                  onClick={(event) => {
                    const field = document.getElementById(item.target);
                    if (!field) return;
                    event.preventDefault();
                    field.scrollIntoView({ block: 'center' });
                    field.focus({ preventScroll: true });
                  }}
                  className="font-semibold text-destructive underline"
                >
                  {item.label}
                </a>
                <span className="text-muted-foreground">: {item.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
