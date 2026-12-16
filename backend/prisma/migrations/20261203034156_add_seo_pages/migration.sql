-- CreateTable
CREATE TABLE `seo_pages` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `page_key` VARCHAR(60) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` VARCHAR(320) NOT NULL,
    `share_image_id` INTEGER NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),
    `updated_at` TIMESTAMP(0) NOT NULL,

    UNIQUE INDEX `seo_pages_page_key_key`(`page_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `seo_pages` ADD CONSTRAINT `seo_pages_share_image_id_fkey` FOREIGN KEY (`share_image_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
