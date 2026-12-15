import type { MigrationInterface, QueryRunner } from 'typeorm';

export class LessonAttendees1790100350547 implements MigrationInterface {
  name = 'LessonAttendees1790100350547';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`lesson_attendees\` (\`id\` int NOT NULL AUTO_INCREMENT, \`lesson_id\` int NOT NULL, \`user_id\` int NOT NULL, \`add_date\` datetime NOT NULL, \`cancel_date\` datetime NULL, UNIQUE INDEX \`IDX_de9684c6d82c64a00efeb99ec8\` (\`lesson_id\`, \`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP COLUMN \`attendees\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_attendees\` ADD CONSTRAINT \`FK_ba5428a3b2dfd7e268d37f0c248\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_attendees\` ADD CONSTRAINT \`FK_3d7f8700f0729d547f7b4cd3247\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD CONSTRAINT \`FK_5c093a0e4d1f56623c535855be6\` FOREIGN KEY (\`location_id\`) REFERENCES \`location\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP FOREIGN KEY \`FK_5c093a0e4d1f56623c535855be6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_attendees\` DROP FOREIGN KEY \`FK_3d7f8700f0729d547f7b4cd3247\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_attendees\` DROP FOREIGN KEY \`FK_ba5428a3b2dfd7e268d37f0c248\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD \`attendees\` int NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_de9684c6d82c64a00efeb99ec8\` ON \`lesson_attendees\``,
    );
    await queryRunner.query(`DROP TABLE \`lesson_attendees\``);
  }
}
