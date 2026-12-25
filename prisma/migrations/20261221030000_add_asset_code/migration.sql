-- AlterTable
ALTER TABLE `equipments` ADD COLUMN `assetCode` VARCHAR(20) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `equipments_assetCode_key` ON `equipments`(`assetCode`);

-- Fill the existing ten rows with a distinct asset code before making the column required
UPDATE `equipments` SET `assetCode` = CONCAT('EQ', LPAD(`id`, 3, '0')) WHERE `assetCode` IS NULL;
