-- DropForeignKey
ALTER TABLE `services` DROP FOREIGN KEY `services_category_id_fkey`;

-- DropIndex
DROP INDEX `services_category_id_fkey` ON `services`;

-- AlterTable
ALTER TABLE `section_gallery_images` MODIFY `section_id` VARCHAR(100) NOT NULL DEFAULT 'home_gallery';

-- AlterTable
ALTER TABLE `services` MODIFY `category_id` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `services` ADD CONSTRAINT `services_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `service_categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
