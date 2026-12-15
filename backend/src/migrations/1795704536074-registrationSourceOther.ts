import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RegistrationSourceOther1795704536074 implements MigrationInterface {
  name = 'RegistrationSourceOther1795704536074';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`registration_source_other\` text NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`registration_source_other\``,
    );
  }
}
