'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { newKey, type FormatRow, type StepRow, type TextRow } from './service-form-model';

type Errors = Partial<Record<string, string>>;

function move<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

/** Focuses the first input inside the element with the given row key after it renders. */
/** Focuses the first input inside a newly added row. */
function useFocusRow() {
  const [focusKey, setFocusKey] = useState<string | null>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!focusKey) return;

    container.current
      ?.querySelector<HTMLElement>(
        `[data-row="${focusKey}"] input, [data-row="${focusKey}"] textarea`,
      )
      ?.focus();
  }, [focusKey]);

  return { container, focusRow: setFocusKey };
}

/**
 * A list of short text entries (needs, outcomes, ideal clients ...).
 * Enter in a row adds a new row below it. Blank rows are ignored on save.
 */
export function TextListEditor({
  id,
  legend,
  description,
  rows,
  onChange,
  placeholder,
  addLabel,
  error,
}: {
  id: string;
  legend: string;
  description?: string;
  rows: TextRow[];
  onChange: (rows: TextRow[]) => void;
  placeholder?: string;
  addLabel: string;
  error?: string;
}) {
  const { container, focusRow } = useFocusRow();

  function addAfter(index: number) {
    const row = { key: newKey(), value: '' };
    const next = [...rows];
    next.splice(index + 1, 0, row);
    onChange(next);
    focusRow(row.key);
  }

  return (
    <FieldSet id={id} aria-invalid={error ? true : undefined}>
      <FieldLegend variant="label">{legend}</FieldLegend>
      {description && <FieldDescription>{description}</FieldDescription>}

      <div ref={container} className="flex flex-col gap-2">
        {rows.map((row, index) => (
          <div key={row.key} data-row={row.key} className="flex items-center gap-2">
            <Input
              value={row.value}
              placeholder={placeholder}
              aria-label={`${legend} ${index + 1}`}
              onChange={(event) =>
                onChange(
                  rows.map((item) =>
                    item.key === row.key ? { ...item, value: event.target.value } : item,
                  ),
                )
              }
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  addAfter(index);
                }
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="shrink-0 text-muted-foreground"
              onClick={() => onChange(rows.filter((item) => item.key !== row.key))}
            >
              <XIcon aria-hidden="true" />
              <span className="sr-only">
                Remove {legend.toLowerCase()} {index + 1}
              </span>
            </Button>
          </div>
        ))}
      </div>

      <div>
        <Button type="button" variant="outline" size="sm" onClick={() => addAfter(rows.length - 1)}>
          <PlusIcon aria-hidden="true" />
          {addLabel}
        </Button>
      </div>

      {error && <FieldError>{error}</FieldError>}
    </FieldSet>
  );
}

/** Small up / down / remove controls shown on each step and format card. */
function RowControls({
  label,
  index,
  count,
  onMove,
  onRemove,
}: {
  label: string;
  index: number;
  count: number;
  onMove: (to: number) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <ArrowUpIcon aria-hidden="true" />
        <span className="sr-only">Move {label} up</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8"
        disabled={index === count - 1}
        onClick={() => onMove(index + 1)}
      >
        <ArrowDownIcon aria-hidden="true" />
        <span className="sr-only">Move {label} down</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="size-8 text-muted-foreground"
        onClick={onRemove}
      >
        <XIcon aria-hidden="true" />
        <span className="sr-only">Remove {label}</span>
      </Button>
    </div>
  );
}

/** "How we help" steps: title + short paragraph each, in order. */
export function StepListEditor({
  rows,
  onChange,
  errors,
}: {
  rows: StepRow[];
  onChange: (rows: StepRow[]) => void;
  errors: Errors;
}) {
  const { container, focusRow } = useFocusRow();
  const update = (key: string, patch: Partial<StepRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  return (
    <FieldSet id="approach" aria-invalid={errors.approach ? true : undefined}>
      <FieldLegend variant="label">Approach steps</FieldLegend>
      <FieldDescription>
        How you help, in three or four steps. Shown in order on the service page.
      </FieldDescription>

      <div ref={container} className="flex flex-col gap-3">
        {rows.map((row, index) => {
          const titleError = errors[`approach.${index}.title`];
          const bodyError = errors[`approach.${index}.body`];
          return (
            <div
              key={row.key}
              data-row={row.key}
              className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-small font-semibold">Step {index + 1}</span>
                <RowControls
                  label={`step ${index + 1}`}
                  index={index}
                  count={rows.length}
                  onMove={(to) => onChange(move(rows, index, to))}
                  onRemove={() => onChange(rows.filter((item) => item.key !== row.key))}
                />
              </div>
              <FieldGroup className="gap-3">
                <Field data-invalid={titleError ? true : undefined}>
                  <FieldLabel htmlFor={`approach-${row.key}-title`}>Title</FieldLabel>
                  <Input
                    id={`approach-${row.key}-title`}
                    value={row.title}
                    placeholder="Understand the decision"
                    aria-invalid={titleError ? true : undefined}
                    onChange={(event) => update(row.key, { title: event.target.value })}
                  />
                  {titleError && <FieldError>{titleError}</FieldError>}
                </Field>
                <Field data-invalid={bodyError ? true : undefined}>
                  <FieldLabel htmlFor={`approach-${row.key}-body`}>Description</FieldLabel>
                  <Textarea
                    id={`approach-${row.key}-body`}
                    value={row.body}
                    rows={2}
                    aria-invalid={bodyError ? true : undefined}
                    onChange={(event) => update(row.key, { body: event.target.value })}
                  />
                  {bodyError && <FieldError>{bodyError}</FieldError>}
                </Field>
              </FieldGroup>
            </div>
          );
        })}
      </div>

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const row = { key: newKey(), title: '', body: '' };
            onChange([...rows, row]);
            focusRow(row.key);
          }}
        >
          <PlusIcon aria-hidden="true" />
          Add step
        </Button>
      </div>

      {errors.approach && <FieldError>{errors.approach}</FieldError>}
    </FieldSet>
  );
}

/** Engagement formats: name, length or rhythm, summary and an optional "includes" list. */
export function FormatListEditor({
  rows,
  onChange,
  errors,
}: {
  rows: FormatRow[];
  onChange: (rows: FormatRow[]) => void;
  errors: Errors;
}) {
  const { container, focusRow } = useFocusRow();
  const update = (key: string, patch: Partial<FormatRow>) =>
    onChange(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  return (
    <FieldSet id="formats" aria-invalid={errors.formats ? true : undefined}>
      <FieldLegend variant="label">Formats</FieldLegend>
      <FieldDescription>
        Ways to engage, e.g. a 90-minute strategy session. No prices: the site has no public
        pricing.
      </FieldDescription>

      <div ref={container} className="flex flex-col gap-3">
        {rows.map((row, index) => {
          const err = (field: string) => errors[`formats.${index}.${field}`];
          return (
            <div
              key={row.key}
              data-row={row.key}
              className="flex flex-col gap-3 rounded-lg border bg-muted/40 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-small font-semibold">
                  {row.name.trim() || `Format ${index + 1}`}
                </span>
                <RowControls
                  label={`format ${index + 1}`}
                  index={index}
                  count={rows.length}
                  onMove={(to) => onChange(move(rows, index, to))}
                  onRemove={() => onChange(rows.filter((item) => item.key !== row.key))}
                />
              </div>

              <FieldGroup className="gap-3">
                <div className="grid gap-3 sm:grid-cols-[2fr_1fr]">
                  <Field data-invalid={err('name') ? true : undefined}>
                    <FieldLabel htmlFor={`format-${row.key}-name`}>Name</FieldLabel>
                    <Input
                      id={`format-${row.key}-name`}
                      value={row.name}
                      placeholder="Strategy session"
                      aria-invalid={err('name') ? true : undefined}
                      onChange={(event) => update(row.key, { name: event.target.value })}
                    />
                    {err('name') && <FieldError>{err('name')}</FieldError>}
                  </Field>
                  <Field data-invalid={err('length') ? true : undefined}>
                    <FieldLabel htmlFor={`format-${row.key}-length`}>Length or rhythm</FieldLabel>
                    <Input
                      id={`format-${row.key}-length`}
                      value={row.length}
                      placeholder="90 minutes"
                      aria-invalid={err('length') ? true : undefined}
                      onChange={(event) => update(row.key, { length: event.target.value })}
                    />
                    {err('length') && <FieldError>{err('length')}</FieldError>}
                  </Field>
                </div>

                <Field data-invalid={err('summary') ? true : undefined}>
                  <FieldLabel htmlFor={`format-${row.key}-summary`}>Summary</FieldLabel>
                  <Textarea
                    id={`format-${row.key}-summary`}
                    value={row.summary}
                    rows={2}
                    aria-invalid={err('summary') ? true : undefined}
                    onChange={(event) => update(row.key, { summary: event.target.value })}
                  />
                  {err('summary') && <FieldError>{err('summary')}</FieldError>}
                </Field>

                <TextListEditor
                  id={`format-${row.key}-includes`}
                  legend="Includes (optional)"
                  rows={row.includes}
                  onChange={(includes) => update(row.key, { includes })}
                  placeholder="A written summary of next steps"
                  addLabel="Add item"
                />
              </FieldGroup>
            </div>
          );
        })}
      </div>

      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const row: FormatRow = {
              key: newKey(),
              name: '',
              length: '',
              summary: '',
              includes: [],
            };
            onChange([...rows, row]);
            focusRow(row.key);
          }}
        >
          <PlusIcon aria-hidden="true" />
          Add format
        </Button>
      </div>

      {errors.formats && <FieldError>{errors.formats}</FieldError>}
    </FieldSet>
  );
}
