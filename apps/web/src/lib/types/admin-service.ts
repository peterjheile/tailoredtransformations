import type { Service, ImageAsset } from '@/content/types';

export type AdminServiceImage = Omit<ImageAsset, 'placeholder'>;

export type ServiceImageInput = {
  alt: string;
};

export type AdminService = Omit<Service, 'image'> & {
  id: string;
  image?: AdminServiceImage;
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
