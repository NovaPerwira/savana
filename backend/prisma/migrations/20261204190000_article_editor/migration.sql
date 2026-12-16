-- Article editor (parity with the Bakul CMS): featured flag, story blocks, categories and tags, SEO and social
-- overrides, robots flags and a read counter. All columns are optional or have a default, so existing articles stay valid.
ALTER TABLE `artikels`
    ADD COLUMN `featured` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `thumbnail_alt` VARCHAR(255) NULL,
    ADD COLUMN `blocks` JSON NULL,
    ADD COLUMN `categories` JSON NULL,
    ADD COLUMN `tags` JSON NULL,
    ADD COLUMN `views` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `meta_title` VARCHAR(70) NULL,
    ADD COLUMN `meta_description` VARCHAR(170) NULL,
    ADD COLUMN `focus_keyword` VARCHAR(100) NULL,
    ADD COLUMN `canonical_url` VARCHAR(500) NULL,
    ADD COLUMN `social_title` VARCHAR(120) NULL,
    ADD COLUMN `social_description` VARCHAR(300) NULL,
    ADD COLUMN `social_image_id` INTEGER NULL,
    ADD COLUMN `robots_index` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `robots_follow` BOOLEAN NOT NULL DEFAULT true;

-- AddForeignKey
ALTER TABLE `artikels` ADD CONSTRAINT `artikels_social_image_id_fkey` FOREIGN KEY (`social_image_id`) REFERENCES `media_assets`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
