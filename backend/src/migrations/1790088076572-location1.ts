import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Location11790088076572 implements MigrationInterface {
  name = 'Location11790088076572';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`location\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`street\` varchar(255) NULL, \`number\` varchar(255) NULL, \`postal_code\` varchar(255) NULL, \`city\` varchar(255) NULL, \`capacity\` int NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`location\``);
  }
}
