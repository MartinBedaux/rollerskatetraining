import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RegistrationSourceUser1795696937169 implements MigrationInterface {
  name = 'RegistrationSourceUser1795696937169';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`registration_source_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD CONSTRAINT \`FK_5e02f6661679141c43b623286a4\` FOREIGN KEY (\`registration_source_id\`) REFERENCES \`registration_sources\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP FOREIGN KEY \`FK_5e02f6661679141c43b623286a4\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`registration_source_id\``,
    );
  }
}
