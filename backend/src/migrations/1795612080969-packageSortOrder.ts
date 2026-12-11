import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PackageSortOrder1795612080969 implements MigrationInterface {
  name = 'PackageSortOrder1795612080969';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` ADD \`sort_order\` int NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`shop_packages\` DROP COLUMN \`sort_order\``,
    );
  }
}
