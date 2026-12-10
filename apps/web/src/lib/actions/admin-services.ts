'use server';

import { updateTag } from 'next/cache';

import { requireAdmin } from '@/lib/auth-server';
import {
  createAdminService,
  updateAdminService,
  deleteAdminService,
  reorderAdminServices,
} from '@/lib/api/admin-services';

import { handleAdminServiceError } from './admin-service-errors';

import type { ActionResult } from '@/lib/types/action-result';
import type {
  AdminService,
  CreateServiceInput,
  UpdateServiceInput,
  ReorderServicesInput,
} from '@/lib/types/admin-service';

/**
 * Execute an authorized service mutation and invalidate
 * cached public service content after success.
 */
async function executeServiceMutation<T>(mutation: () => Promise<T>): Promise<ActionResult<T>> {
  await requireAdmin();

  let data: T;

  try {
    data = await mutation();
  } catch (error) {
    return handleAdminServiceError(error);
  }

  updateTag('services');

  return {
    success: true,
    data,
  };
}

/** Create a new service. */
export async function createServiceAction(
  data: CreateServiceInput,
  image?: File,
): Promise<ActionResult<AdminService>> {
  return executeServiceMutation(() => createAdminService(data, image));
}

/** Update an existing service. */
export async function updateServiceAction(
  id: string,
  data: UpdateServiceInput,
  image?: File,
): Promise<ActionResult<AdminService>> {
  return executeServiceMutation(() => updateAdminService(id, data, image));
}

/** Publish or unpublish an existing service. */
export async function setServicePublishedAction(
  id: string,
  isPublished: boolean,
): Promise<ActionResult<AdminService>> {
  return executeServiceMutation(() => updateAdminService(id, { isPublished }));
}

/** Permanently delete an existing service. */
export async function deleteServiceAction(id: string): Promise<ActionResult<null>> {
  return executeServiceMutation(async () => {
    await deleteAdminService(id);

    return null;
  });
}

/** Update the display order of all services. */
export async function reorderServicesAction(
  data: ReorderServicesInput,
): Promise<ActionResult<AdminService[]>> {
  return executeServiceMutation(() => reorderAdminServices(data));
}
