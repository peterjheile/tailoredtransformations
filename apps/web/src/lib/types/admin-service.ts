import type { Service, ImageAsset } from '@/content/types';

export type ServiceImageInput = Omit<ImageAsset, 'placeholder'>;

export type AdminService = Omit<Service, 'image'> & {
  id: string;
  image?: ServiceImageInput;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CreateServiceInput = Omit<Service, 'order' | 'image'> & {
  order?: number;
  isPublished?: boolean;
  image?: ServiceImageInput | null;
};

export type UpdateServiceInput = Partial<Omit<CreateServiceInput, 'slug'>>;

export type ReorderServicesInput = {
  ids: string[];
};
