'use client';

import { useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { ImageUpIcon, RefreshCwIcon, Trash2Icon, TriangleAlertIcon, Undo2Icon } from 'lucide-react';
import type { ServiceImageInput } from '@/lib/types/admin-service';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import type { ImageState } from './service-form-model';

/**
 * ============================================================================
 *  PENDING INTEGRATION: IMAGE UPLOAD
 * ============================================================================
 * Picking or dropping a file works and shows a local preview with its real
 * size, but nothing is uploaded: there is no upload endpoint yet. When it
 * exists:
 *   1. set IMAGE_UPLOAD_AVAILABLE to true (hides the "not connected" notices)
 *   2. in service-form.tsx, at the PENDING INTEGRATION marker, upload
 *      `values.image.file` and send the returned { src, width, height } with
 *      the alt text as `image` (create and update both accept it).
 * Width and height already come from the file itself, so the admin never
 * types them. Removing an image works today (update with image: null).
 */
export const IMAGE_UPLOAD_AVAILABLE = false;

export const imageRules = {
  accept: 'image/jpeg,image/png,image/webp,image/avif',
  types: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  maxBytes: 5 * 1024 * 1024,
  label: 'JPG, PNG, WebP or AVIF, up to 5 MB. Portrait (about 4:5) fits the swatch best.',
};

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Reads the pixel size of a picked file so nobody has to type it. */
function readDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    img.onerror = () => reject(new Error('unreadable'));
    img.src = url;
  });
}

export function ServiceImageField({
  value,
  original,
  alt,
  altError,
  onChange,
  onAltChange,
}: {
  value: ImageState;
  /** The image the service had when the page loaded, for undo. */
  original?: ServiceImageInput;
  alt: string;
  altError?: string;
  onChange: (value: ImageState) => void;
  onAltChange: (alt: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const altId = useId();
  const [isDragging, setIsDragging] = useState(false);
  const [fileError, setFileError] = useState('');

  // Free the local preview URL when the picked file changes or the form unmounts.
  const previewUrl = value.kind === 'selected' ? value.previewUrl : null;
  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function acceptFile(file: File | undefined) {
    setFileError('');
    if (!file) return;

    if (!imageRules.types.includes(file.type)) {
      setFileError('That file type is not supported. Use JPG, PNG, WebP or AVIF.');
      return;
    }
    if (file.size > imageRules.maxBytes) {
      setFileError(
        `That file is ${formatBytes(file.size)}. The limit is ${formatBytes(imageRules.maxBytes)}.`,
      );
      return;
    }

    const url = URL.createObjectURL(file);
    try {
      const { width, height } = await readDimensions(url);
      onChange({ kind: 'selected', file, previewUrl: url, width, height });
    } catch {
      URL.revokeObjectURL(url);
      setFileError('That image could not be read. Try another file.');
    }
  }

  const openPicker = () => inputRef.current?.click();
  const restoreOriginal = () =>
    onChange(original ? { kind: 'existing', image: original } : { kind: 'none' });

  const dropHandlers = {
    onDragOver: (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(true);
    },
    onDragLeave: () => setIsDragging(false),
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragging(false);
      void acceptFile(event.dataTransfer.files[0]);
    },
  };

  const hasImage = value.kind !== 'none';
  const removedOriginal = value.kind === 'none' && original;

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={imageRules.accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          void acceptFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      {!hasImage ? (
        <button
          type="button"
          onClick={openPicker}
          {...dropHandlers}
          className={cn(
            'flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed bg-muted/40 px-4 py-10 text-center transition-colors hover:border-ring hover:bg-muted',
            isDragging && 'border-ring bg-brand-subtle',
          )}
        >
          <span className="grid size-11 place-items-center rounded-full bg-background text-muted-foreground shadow-xs">
            <ImageUpIcon className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col gap-1">
            <span className="text-small font-medium">
              {isDragging ? 'Drop to preview' : 'Drag an image here, or choose a file'}
            </span>
            <span className="text-xs text-muted-foreground">{imageRules.label}</span>
          </span>
        </button>
      ) : (
        <div className="flex flex-col gap-3" {...dropHandlers}>
          <div
            className={cn(
              'relative mx-auto aspect-[4/5] w-full max-w-60 overflow-hidden rounded-lg border bg-muted',
              isDragging && 'ring-2 ring-ring',
            )}
          >
            <Image
              src={value.kind === 'existing' ? value.image.src : value.previewUrl}
              alt=""
              fill
              unoptimized
              sizes="240px"
              className="object-cover"
            />
            {value.kind === 'selected' && !IMAGE_UPLOAD_AVAILABLE && (
              <Badge className="absolute top-2 left-2 bg-highlight text-highlight-foreground">
                Preview only
              </Badge>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground">
            {value.kind === 'existing'
              ? `Current image · ${value.image.width} × ${value.image.height}`
              : `${value.file.name} · ${value.width} × ${value.height} · ${formatBytes(value.file.size)}`}
          </p>

          <div className="flex flex-wrap justify-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={openPicker}>
              <RefreshCwIcon aria-hidden="true" />
              {value.kind === 'selected' ? 'Choose another' : 'Replace'}
            </Button>
            {value.kind === 'selected' ? (
              <Button type="button" variant="ghost" size="sm" onClick={restoreOriginal}>
                <Undo2Icon aria-hidden="true" />
                {original ? 'Keep current image' : 'Discard'}
              </Button>
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => onChange({ kind: 'none' })}
              >
                <Trash2Icon aria-hidden="true" />
                Remove
              </Button>
            )}
          </div>
        </div>
      )}

      {fileError && (
        <p role="alert" className="text-small text-destructive">
          {fileError}
        </p>
      )}

      {removedOriginal && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md bg-muted px-3 py-2 text-small">
          <span>The current image will be removed when you save.</span>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0"
            onClick={restoreOriginal}
          >
            Undo
          </Button>
        </div>
      )}

      {value.kind === 'selected' && !IMAGE_UPLOAD_AVAILABLE && (
        <Alert>
          <TriangleAlertIcon aria-hidden="true" />
          <AlertTitle>Upload not connected yet</AlertTitle>
          <AlertDescription>
            This file is only previewed here and will not be saved.
            {original ? ' The current image stays until uploads are available.' : ''}
          </AlertDescription>
        </Alert>
      )}

      {hasImage && (
        <Field data-invalid={altError ? true : undefined}>
          <FieldLabel htmlFor={altId}>Alt text</FieldLabel>
          <Textarea
            id={altId}
            value={alt}
            rows={2}
            maxLength={200}
            placeholder="Rod Taylor advising an executive team"
            aria-invalid={altError ? true : undefined}
            onChange={(event) => onAltChange(event.target.value)}
          />
          <FieldDescription>
            What the photo shows, in one sentence, for screen readers and search.
          </FieldDescription>
          {altError && <FieldError>{altError}</FieldError>}
        </Field>
      )}

      {!IMAGE_UPLOAD_AVAILABLE && value.kind !== 'selected' && (
        <p className="text-xs text-muted-foreground">
          Uploading is coming soon. You can preview a file now; it will not be saved yet.
        </p>
      )}
    </div>
  );
}
