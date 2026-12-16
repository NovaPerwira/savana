-- AlterTable
ALTER TABLE `savana_infos` ADD COLUMN `hours_label` VARCHAR(60) NOT NULL DEFAULT 'Open Daily',
    ADD COLUMN `menu_title` VARCHAR(60) NOT NULL DEFAULT 'Menu';

-- AlterTable
ALTER TABLE `about_hero` ADD COLUMN `cta_label` VARCHAR(60) NOT NULL DEFAULT 'Book via WhatsApp';

-- AlterTable
ALTER TABLE `treatment_menu` ADD COLUMN `empty_note` VARCHAR(255) NOT NULL DEFAULT 'The full price list for this menu is available on request.',
    ADD COLUMN `empty_link_label` VARCHAR(60) NOT NULL DEFAULT 'Message us on WhatsApp';

-- AlterTable
ALTER TABLE `blog_hero` ADD COLUMN `back_label` VARCHAR(60) NOT NULL DEFAULT '← Back to the blog';
