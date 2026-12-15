import type { MigrationInterface, QueryRunner } from 'typeorm';

export class WaitingList1791018591960 implements MigrationInterface {
  name = 'WaitingList1791018591960';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`email_verification\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`email_verified\` tinyint NOT NULL DEFAULT 0, \`token_hashed\` varchar(255) NOT NULL, \`expires_at\` datetime NOT NULL, \`token_valid\` tinyint NOT NULL DEFAULT 1, \`token_used\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_3ffc9210f041753e837b29d9e5\` (\`email\`), INDEX \`IDX_24f820c0d6d204d4c6f86f659c\` (\`token_hashed\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`waiting_list\` (\`id\` int NOT NULL AUTO_INCREMENT, \`lesson_id\` int NOT NULL, \`user_id\` int NOT NULL, \`add_date\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`cancel_date\` datetime NULL, UNIQUE INDEX \`IDX_5b39188ea84e92942dc7d40a95\` (\`lesson_id\`, \`user_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`waiting_list\` ADD CONSTRAINT \`FK_5fed2871f488b5da4ee456da0c5\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`waiting_list\` ADD CONSTRAINT \`FK_9a211a46f0408aa6da79a82dddc\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`waiting_list\` DROP FOREIGN KEY \`FK_9a211a46f0408aa6da79a82dddc\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`waiting_list\` DROP FOREIGN KEY \`FK_5fed2871f488b5da4ee456da0c5\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_5b39188ea84e92942dc7d40a95\` ON \`waiting_list\``,
    );
    await queryRunner.query(`DROP TABLE \`waiting_list\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_24f820c0d6d204d4c6f86f659c\` ON \`email_verification\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_3ffc9210f041753e837b29d9e5\` ON \`email_verification\``,
    );
    await queryRunner.query(`DROP TABLE \`email_verification\``);
  }
}
