import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUsers1787129788258 implements MigrationInterface {
    name = 'CreateUsers1787129788258'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`image\` varchar(255) NOT NULL DEFAULT '', \`password\` varchar(255) NOT NULL, \`first_name\` varchar(255) NOT NULL, \`last_name\` varchar(255) NOT NULL, \`middle_name\` varchar(255) NOT NULL DEFAULT '', \`nick_name\` varchar(255) NOT NULL DEFAULT '', \`phone_number\` varchar(255) NOT NULL DEFAULT '', \`birth_date\` date NULL, \`role\` enum ('admin', 'trainer', 'user', 'guest') NOT NULL DEFAULT 'user', PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`users\``);
    }

}
