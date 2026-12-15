import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LoginAttempts1794654027520 implements MigrationInterface {
  name = 'LoginAttempts1794654027520';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`failed_login_attempts\` int NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`login_locked_until\` timestamp NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`login_locked_until\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`failed_login_attempts\``,
    );
  }
}
