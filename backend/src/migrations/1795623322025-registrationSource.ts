import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RegistrationSource1795623322025 implements MigrationInterface {
  name = 'RegistrationSource1795623322025';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`registration_sources\` (\`id\` int NOT NULL AUTO_INCREMENT, \`is_active\` tinyint NOT NULL DEFAULT 1, \`is_other\` tinyint NOT NULL DEFAULT 0, \`sort_order\` int NOT NULL DEFAULT '0', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`registration_source_translations\` (\`id\` int NOT NULL AUTO_INCREMENT, \`registration_source_id\` int NOT NULL, \`locale\` varchar(10) NOT NULL, \`name\` varchar(255) NOT NULL, UNIQUE INDEX \`IDX_5044111d4802a1412727246cdd\` (\`registration_source_id\`, \`locale\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`registration_source_translations\` ADD CONSTRAINT \`FK_837d74421fef7544443d61153b5\` FOREIGN KEY (\`registration_source_id\`) REFERENCES \`registration_sources\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    const result = (await queryRunner.query(`
        INSERT INTO registration_sources (is_active, is_other, sort_order)
        VALUES (1, 1, 0)
    `)) as unknown as { insertId: number };

    const registrationSourceId = result.insertId;

    await queryRunner.query(
      `
        INSERT INTO registration_source_translations (
            registration_source_id,
            locale,
            name
        )
        VALUES (?, ?, ?)
      `,
      [registrationSourceId, 'en', 'Other, please specify:'],
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`registration_source_translations\` DROP FOREIGN KEY \`FK_837d74421fef7544443d61153b5\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_5044111d4802a1412727246cdd\` ON \`registration_source_translations\``,
    );
    await queryRunner.query(`DROP TABLE \`registration_source_translations\``);
    await queryRunner.query(`DROP TABLE \`registration_sources\``);
  }
}
