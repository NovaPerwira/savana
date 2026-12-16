-- AlterTable
ALTER TABLE `about_highlights` ADD COLUMN `tree_image_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `home_hero` ADD COLUMN `badge_image_id` INTEGER NULL;

-- AlterTable
ALTER TABLE `savana_infos` ADD COLUMN `map_image_id` INTEGER NULL;

-- CreateTable
CREATE TABLE `about_strip_images` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `image_id` INTEGER NOT NULL,
    `object_position` VARCHAR(40) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `about_tree_hotspots` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `label` VARCHAR(100) NOT NULL,
    `description` VARCHAR(500) NULL,
    `left_percent` DOUBLE NOT NULL,
    `top_percent` DOUBLE NOT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `savana_infos` ADD CONSTRAINT `savana_infos_map_image_id_fkey` FOREIGN KEY (`map_image_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `home_hero` ADD CONSTRAINT `home_hero_badge_image_id_fkey` FOREIGN KEY (`badge_image_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `about_highlights` ADD CONSTRAINT `about_highlights_tree_image_id_fkey` FOREIGN KEY (`tree_image_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `about_strip_images` ADD CONSTRAINT `about_strip_images_image_id_fkey` FOREIGN KEY (`image_id`) REFERENCES `media_assets`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
