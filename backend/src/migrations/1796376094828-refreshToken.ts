import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RefreshToken1796376094828 implements MigrationInterface {
  name = 'RefreshToken1796376094828';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`refresh_sessions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`token_family\` varchar(64) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`last_used_at\` timestamp NULL, \`expires_at\` timestamp NOT NULL, \`revoked_at\` timestamp NULL, \`user_agent\` varchar(512) NULL, \`ip_address\` varchar(45) NULL, INDEX \`IDX_0abd4ffe21be97f3d327c18d49\` (\`user_id\`, \`revoked_at\`), UNIQUE INDEX \`IDX_4ece900de44011f3e0a4d3c050\` (\`token_family\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `CREATE TABLE \`refresh_session_tokens\` (\`id\` int NOT NULL AUTO_INCREMENT, \`session_id\` int NOT NULL, \`token_hashed\` varchar(255) NOT NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`expires_at\` timestamp NOT NULL, \`used_at\` timestamp NULL, \`replaced_by_token_id\` int NULL, INDEX \`IDX_81ad75bb3c4906b78551e678ad\` (\`token_hashed\`), INDEX \`IDX_bacdf012564b80a34976435b6b\` (\`session_id\`, \`used_at\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_sessions\` ADD CONSTRAINT \`FK_a7ab4fd82c654c85b9de53d971a\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` ADD CONSTRAINT \`FK_d63d0f636c8ca63932787d0d010\` FOREIGN KEY (\`session_id\`) REFERENCES \`refresh_sessions\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`refresh_session_tokens\` DROP FOREIGN KEY \`FK_d63d0f636c8ca63932787d0d010\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`refresh_sessions\` DROP FOREIGN KEY \`FK_a7ab4fd82c654c85b9de53d971a\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_bacdf012564b80a34976435b6b\` ON \`refresh_session_tokens\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_81ad75bb3c4906b78551e678ad\` ON \`refresh_session_tokens\``,
    );
    await queryRunner.query(`DROP TABLE \`refresh_session_tokens\``);
    await queryRunner.query(
      `DROP INDEX \`IDX_4ece900de44011f3e0a4d3c050\` ON \`refresh_sessions\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_0abd4ffe21be97f3d327c18d49\` ON \`refresh_sessions\``,
    );
    await queryRunner.query(`DROP TABLE \`refresh_sessions\``);
  }
}
