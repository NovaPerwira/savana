-- CreateTable
CREATE TABLE `hidden_sections` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `page_key` VARCHAR(60) NOT NULL,
    `section_key` VARCHAR(60) NOT NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP(0),

    UNIQUE INDEX `hidden_sections_page_key_section_key_key`(`page_key`, `section_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
