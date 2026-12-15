import type { MigrationInterface, QueryRunner } from 'typeorm';

export class ForgotPassword1790675002142 implements MigrationInterface {
  name = 'ForgotPassword1790675002142';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`password_reset_tokens\` (\`id\` int NOT NULL AUTO_INCREMENT, \`user_id\` int NOT NULL, \`token_hashed\` varchar(255) NOT NULL, \`expires_at\` datetime NOT NULL, \`token_valid\` tinyint NOT NULL DEFAULT 1, \`token_used\` tinyint NOT NULL DEFAULT 0, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX \`IDX_52ac39dd8a28730c63aeb428c9\` (\`user_id\`), INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\` (\`token_hashed\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`IDX_4092d7f7d1bb7a77eafb26e6b6\` ON \`password_reset_tokens\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_52ac39dd8a28730c63aeb428c9\` ON \`password_reset_tokens\``,
    );
    await queryRunner.query(`DROP TABLE \`password_reset_tokens\``);
  }
}
