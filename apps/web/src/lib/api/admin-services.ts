import 'server-only';

import { authenticatedFetch } from './server';
import type {
  AdminService,
  CreateServiceInput,
  UpdateServiceInput,
  ReorderServicesInput,
} from '@/lib/types/admin-service';

const SERVICES_PATH = 'admin/services';
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

export class AdminServicesApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'AdminServicesApiError';
  }
}

/** Convert unsuccessful API responses into a consistent error. */
async function ensureSuccess(response: Response): Promise<void> {
  if (response.ok) {
    return;
  }

  const body = (await response.json().catch(() => null)) as {
    message?: string | string[];
  } | null;

  const message = Array.isArray(body?.message)
    ? body.message.join('; ')
    : typeof body?.message === 'string'
      ? body.message
      : 'The services API request failed.';

  throw new AdminServicesApiError(response.status, message);
}

function createMutationBody(
  data: CreateServiceInput | UpdateServiceInput,
  image?: File,
): Pick<RequestInit, 'body' | 'headers'> {
  if (image === undefined) {
    return {
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    };
  }

  if (!(image instanceof File) || image.size === 0) {
    throw new AdminServicesApiError(400, 'The selected image is invalid.');
  }

  if (image.size > MAX_IMAGE_SIZE) {
    throw new AdminServicesApiError(413, 'Image must not exceed 10 MiB.');
  }

  const formData = new FormData();

  formData.append('data', JSON.stringify(data));
  formData.append('image', image);

  return {
    body: formData,
  };
}

/** Retrieve all services, including unpublished services. */
export async function fetchAdminServices(): Promise<AdminService[]> {
  const response = await authenticatedFetch(SERVICES_PATH);

  await ensureSuccess(response);

  return response.json();
}

/** Retrieve an individual service by its database ID. */
export async function fetchAdminService(id: string): Promise<AdminService | null> {
  const response = await authenticatedFetch(`${SERVICES_PATH}/${encodeURIComponent(id)}`);

  if (response.status === 404) {
    return null;
  }

  await ensureSuccess(response);

  return response.json();
}

/** Create a new service. */
/** Create a new service. */
export async function createAdminService(
  data: CreateServiceInput,
  image?: File,
): Promise<AdminService> {
  const response = await authenticatedFetch(SERVICES_PATH, {
    method: 'POST',
    ...createMutationBody(data, image),
  });

  await ensureSuccess(response);

  return response.json();
}

/** Update an existing service. */
/** Update an existing service. */
export async function updateAdminService(
  id: string,
  data: UpdateServiceInput,
  image?: File,
): Promise<AdminService> {
  const response = await authenticatedFetch(`${SERVICES_PATH}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    ...createMutationBody(data, image),
  });

  await ensureSuccess(response);

  return response.json();
}

/** Permanently delete a service. */
export async function deleteAdminService(id: string): Promise<void> {
  const response = await authenticatedFetch(`${SERVICES_PATH}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  await ensureSuccess(response);
}

/** Update the display order of all services. */
export async function reorderAdminServices(data: ReorderServicesInput): Promise<AdminService[]> {
  const response = await authenticatedFetch(`${SERVICES_PATH}/reorder`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  await ensureSuccess(response);

  return response.json();
}
