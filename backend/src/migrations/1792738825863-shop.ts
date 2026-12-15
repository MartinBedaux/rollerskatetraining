import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Shop1792738825863 implements MigrationInterface {
  name = 'Shop1792738825863';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`shop_packages\` (\`id\` int NOT NULL AUTO_INCREMENT, \`title\` varchar(100) NOT NULL, \`description\` text NULL, \`credits\` int NOT NULL, \`price_in_cents\` int NOT NULL, \`eligibility_type\` enum ('regular', 'reduced', 'student', 'low_income', 'stadspas') NOT NULL DEFAULT 'regular', \`is_active\` tinyint NOT NULL DEFAULT 1, \`starts_at\` datetime NULL, \`ends_at\` datetime NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`shop_packages\``);
  }
}
