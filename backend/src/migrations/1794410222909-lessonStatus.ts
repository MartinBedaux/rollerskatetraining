import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LessonStatus1794410222909 implements MigrationInterface {
  name = 'LessonStatus1794410222909';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD \`status\` enum ('scheduled', 'cancelled') NOT NULL DEFAULT 'scheduled'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`status\``);
  }
}
