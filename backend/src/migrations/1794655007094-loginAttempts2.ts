import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LoginAttempts21794655007094 implements MigrationInterface {
  name = 'LoginAttempts21794655007094';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`failed_login_attempts_started_at\` timestamp NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`failed_login_attempts_started_at\``,
    );
  }
}
