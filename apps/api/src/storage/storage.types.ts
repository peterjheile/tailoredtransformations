export interface UploadObjectInput {
  key: string;
  body: Buffer;
  contentType: string;
  cacheControl?: string;
}

export interface UploadedObject {
  key: string;
  url: string;
}
