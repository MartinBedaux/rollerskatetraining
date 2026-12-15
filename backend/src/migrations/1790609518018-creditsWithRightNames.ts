import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreditsWithRightNames1790609518018 implements MigrationInterface {
  name = 'CreditsWithRightNames1790609518018';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`credit_balance\` (\`user_id\` int NOT NULL, \`credits\` int NOT NULL DEFAULT '0', \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`user_id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`credit_purchases\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`amount\` int NOT NULL, \`amount_in_cents\` int NOT NULL, \`status\` enum ('pending', 'completed', 'failed', 'refunded') NOT NULL, \`payment_provider_id\` varchar(255) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_99ba1ee93d93a52db08302eed7\` (\`payment_provider_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`credit_transactions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`amount\` int NOT NULL, \`type\` enum ('purchase', 'lesson_attendance', 'lesson_cancellation_refund', 'refund', 'adjustment') NOT NULL, \`purchase_id\` int NULL, \`lesson_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_balance\` ADD CONSTRAINT \`FK_56dcdde8391ca1171370ac19034\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` ADD CONSTRAINT \`FK_e4b42966827f8e07f9880e78310\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_9ac41a5292ef4d8356a86be30c2\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_e6b319fa54cca003e1f3745649c\` FOREIGN KEY (\`purchase_id\`) REFERENCES \`credit_purchases\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_fcc259f83b48f07150382222013\` FOREIGN KEY (\`lesson_id\`) REFERENCES \`lessons\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_fcc259f83b48f07150382222013\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_e6b319fa54cca003e1f3745649c\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_9ac41a5292ef4d8356a86be30c2\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` DROP FOREIGN KEY \`FK_e4b42966827f8e07f9880e78310\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_balance\` DROP FOREIGN KEY \`FK_56dcdde8391ca1171370ac19034\``,
    );
    await queryRunner.query(`DROP TABLE \`credit_transactions\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_99ba1ee93d93a52db08302eed7\` ON \`credit_purchases\``,
    );
    await queryRunner.query(`DROP TABLE \`credit_purchases\``);
    await queryRunner.query(`DROP TABLE \`credit_balance\``);
  }
}
