import type { MigrationInterface, QueryRunner } from 'typeorm';

export class ShopPackageEntityAdjustmen1793179355394 implements MigrationInterface {
  name = 'ShopPackageEntityAdjustmen1793179355394';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` DROP COLUMN \`description\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` DROP COLUMN \`title\``,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` ADD \`title\` varchar(100) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` ADD \`description\` text NULL`,
    );
  }
}
