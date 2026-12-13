import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RefreshTokenEncryption1796997380409 implements MigrationInterface {
  name = 'RefreshTokenEncryption1796997380409';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`IDX_24f820c0d6d204d4c6f86f659c\` ON \`email_verification\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\` ON \`password_reset_tokens\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_81ad75bb3c4906b78551e678ad\` ON \`refresh_session_tokens\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` ADD \`replacement_token_encrypted\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` ADD UNIQUE INDEX \`IDX_24f820c0d6d204d4c6f86f659c\` (\`token_hashed\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`password_reset_tokens\` ADD UNIQUE INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\` (\`token_hashed\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` ADD UNIQUE INDEX \`IDX_81ad75bb3c4906b78551e678ad\` (\`token_hashed\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` DROP INDEX \`IDX_81ad75bb3c4906b78551e678ad\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`password_reset_tokens\` DROP INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`email_verification\` DROP INDEX \`IDX_24f820c0d6d204d4c6f86f659c\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` DROP COLUMN \`replacement_token_encrypted\``,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_81ad75bb3c4906b78551e678ad\` ON \`refresh_session_tokens\` (\`token_hashed\`)`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\` ON \`password_reset_tokens\` (\`token_hashed\`)`,
    );
    await queryRunner.query(
      `CREATE INDEX \`IDX_24f820c0d6d204d4c6f86f659c\` ON \`email_verification\` (\`token_hashed\`)`,
    );
  }
}
