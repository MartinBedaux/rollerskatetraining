import { MigrationInterface, QueryRunner } from 'typeorm';

export class TranslationsLessonAndShopPackages21793098214249 implements MigrationInterface {
  name = 'TranslationsLessonAndShopPackages21793098214249';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`shop_package_translations\` (\`id\` int NOT NULL AUTO_INCREMENT, \`shop_package_id\` int NOT NULL, \`locale\` varchar(10) NOT NULL, \`title\` varchar(100) NOT NULL, \`description\` text NULL, UNIQUE INDEX \`IDX_b102e6017881f66a93e2e2c8da\` (\`shop_package_id\`, \`locale\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`lesson_translations\` (\`id\` int NOT NULL AUTO_INCREMENT, \`lesson_id\` int NOT NULL, \`locale\` varchar(10) NOT NULL, \`title\` varchar(255) NOT NULL, \`description\` text NOT NULL DEFAULT '', UNIQUE INDEX \`IDX_95bb9a11224ce2da37db5f0397\` (\`lesson_id\`, \`locale\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`shop_package_translations\` ADD CONSTRAINT \`FK_252db3b1c1fb525da0261fc1640\` FOREIGN KEY (\`shop_package_id\`) REFERENCES \`shop_packages\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lesson_translations\` ADD CONSTRAINT \`FK_f5b126947703f3372ce59bc6d78\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`lesson_translations\` DROP FOREIGN KEY \`FK_f5b126947703f3372ce59bc6d78\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`shop_package_translations\` DROP FOREIGN KEY \`FK_252db3b1c1fb525da0261fc1640\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_95bb9a11224ce2da37db5f0397\` ON \`lesson_translations\``,
    );
    await queryRunner.query(`DROP TABLE \`lesson_translations\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_b102e6017881f66a93e2e2c8da\` ON \`shop_package_translations\``,
    );
    await queryRunner.query(`DROP TABLE \`shop_package_translations\``);
  }
}
