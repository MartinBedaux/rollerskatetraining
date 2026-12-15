import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LessonCancelled1794415941016 implements MigrationInterface {
  name = 'LessonCancelled1794415941016';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD \`cancelled_at\` datetime NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD \`cancellation_reason\` text NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP COLUMN \`cancellation_reason\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP COLUMN \`cancelled_at\``,
    );
  }
}
