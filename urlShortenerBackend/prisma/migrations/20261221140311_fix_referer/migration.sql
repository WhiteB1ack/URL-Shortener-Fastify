/*
  Warnings:

  - You are about to drop the column `renferer` on the `ClickLog` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "ClickLog" DROP COLUMN "renferer",
ADD COLUMN     "referer" TEXT;
