import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TokenVersion1794673826028 implements MigrationInterface {
  name = 'TokenVersion1794673826028';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`token_version\` int NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`token_version\``,
    );
  }
}
