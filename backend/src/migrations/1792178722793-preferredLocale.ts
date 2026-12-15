import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PreferredLocale1792178722793 implements MigrationInterface {
  name = 'PreferredLocale1792178722793';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`preferred_locale\` varchar(5) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`preferred_locale\``,
    );
  }
}
