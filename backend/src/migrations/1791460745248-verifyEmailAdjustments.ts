import type { MigrationInterface, QueryRunner } from 'typeorm';

export class VerifyEmailAdjustments1791460745248 implements MigrationInterface {
  name = 'VerifyEmailAdjustments1791460745248';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`IDX_3ffc9210f041753e837b29d9e5\` ON \`email_verification\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` DROP COLUMN \`email\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` DROP COLUMN \`email_verified\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` ADD \`user_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`email_verified\` tinyint NOT NULL DEFAULT 0`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` DROP FOREIGN KEY \`FK_5c093a0e4d1f56623c535855be6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` CHANGE \`location_id\` \`location_id\` int NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_e7eb5e3c3dd984d69f6eb1cdf1\` ON \`email_verification\` (\`user_id\`)`,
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
      `DROP INDEX \`IDX_e7eb5e3c3dd984d69f6eb1cdf1\` ON \`email_verification\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` CHANGE \`location_id\` \`location_id\` int NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`lessons\` ADD CONSTRAINT \`FK_5c093a0e4d1f56623c535855be6\` FOREIGN KEY (\`location_id\`) REFERENCES \`location\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`email_verified\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` DROP COLUMN \`user_id\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` ADD \`email_verified\` tinyint NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` ADD \`email\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_3ffc9210f041753e837b29d9e5\` ON \`email_verification\` (\`email\`)`,
    );
  }
}
