import type { MigrationInterface, QueryRunner } from 'typeorm';

export class UsersAlterPhoneNumber1787135396771 implements MigrationInterface {
  name = 'UsersAlterPhoneNumber1787135396771';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`phone_number\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`phone_number\` varchar(20) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD UNIQUE INDEX \`IDX_17d1817f241f10a3dbafb169fd\` (\`phone_number\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP INDEX \`IDX_17d1817f241f10a3dbafb169fd\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` DROP COLUMN \`phone_number\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`phone_number\` varchar(255) NOT NULL DEFAULT ''`,
    );
  }
}
