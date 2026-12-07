/*
  Warnings:

  - A unique constraint covering the columns `[imageKey]` on the table `services` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "services" ADD COLUMN     "imageKey" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "services_imageKey_key" ON "services"("imageKey");
