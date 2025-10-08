-- AlterTable
ALTER TABLE `dudi` ADD COLUMN `kategori` VARCHAR(191) NULL,
    ADD COLUMN `kouta` SMALLINT NULL,
    ADD COLUMN `tentang_perusahaan` VARCHAR(191) NULL,
    MODIFY `penanggung_jawab` VARCHAR(225) NULL;

-- CreateTable
CREATE TABLE `kategori` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `kategori_nama_key`(`nama`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
