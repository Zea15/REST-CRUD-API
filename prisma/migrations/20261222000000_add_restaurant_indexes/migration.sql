-- CreateIndex (must exist before dropping the unique index used by the FK)
CREATE INDEX `michelin_awards_restaurantId_idx` ON `michelin_awards`(`restaurantId`);

-- DropIndex
DROP INDEX `michelin_awards_restaurantId_year_level_key` ON `michelin_awards`;

-- AlterTable
ALTER TABLE `districts` MODIFY `name` VARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE `food_types` MODIFY `name` VARCHAR(60) NOT NULL;

-- AlterTable
ALTER TABLE `michelin_awards` MODIFY `year` SMALLINT NOT NULL,
    MODIFY `level` VARCHAR(20) NULL;

-- AlterTable
ALTER TABLE `provinces` MODIFY `name` VARCHAR(100) NOT NULL;

-- AlterTable
ALTER TABLE `restaurants` MODIFY `postcode` CHAR(5) NULL,
    MODIFY `latitude` DECIMAL(9, 6) NULL,
    MODIFY `longitude` DECIMAL(9, 6) NULL,
    MODIFY `phone` VARCHAR(150) NULL,
    MODIFY `email` VARCHAR(200) NULL,
    MODIFY `highlight` VARCHAR(255) NULL,
    ALTER COLUMN `acceptsCredit` DROP DEFAULT,
    ALTER COLUMN `acceptsCash` DROP DEFAULT,
    ALTER COLUMN `createdAt` DROP DEFAULT;

-- RenameIndex
ALTER TABLE `restaurant_food_types` RENAME INDEX `restaurant_food_types_foodTypeId_fkey` TO `restaurant_food_types_foodTypeId_idx`;

-- RenameIndex
ALTER TABLE `restaurants` RENAME INDEX `restaurants_districtId_fkey` TO `restaurants_districtId_idx`;
