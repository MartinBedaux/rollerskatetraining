import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OwnSkates1794074011850 implements MigrationInterface {
  name = 'OwnSkates1794074011850';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`has_own_skates\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`shoe_size\` smallint NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`shoe_size\``);
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`has_own_skates\``,
    );
  }
}
