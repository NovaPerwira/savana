-- AlterTable
ALTER TABLE `home_hero` ADD COLUMN `review_rank` VARCHAR(20) NOT NULL DEFAULT '#1',
    ADD COLUMN `review_title` VARCHAR(150) NOT NULL DEFAULT 'Most Reviewed Spa & Salon',
    ADD COLUMN `review_subtitle` VARCHAR(150) NOT NULL DEFAULT 'in Nusa Lembongan';
