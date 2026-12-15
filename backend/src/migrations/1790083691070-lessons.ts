import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Lessons1790083691070 implements MigrationInterface {
  name = 'Lessons1790083691070';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`lessons\` (\`id\` int NOT NULL AUTO_INCREMENT, \`start_date_time\` datetime NOT NULL, \`end_date_time\` datetime NOT NULL, \`location_id\` int NOT NULL DEFAULT '0', \`attendees\` int NOT NULL DEFAULT '0', \`level\` enum ('beginner', 'intermediate', 'advanced', 'all') NOT NULL, \`title\` varchar(255) NOT NULL DEFAULT '', \`description\` varchar(255) NOT NULL DEFAULT '', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`lessons\``);
  }
}
