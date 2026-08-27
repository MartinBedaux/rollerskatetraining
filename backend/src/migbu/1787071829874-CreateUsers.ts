import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateUsers1787071829874 implements MigrationInterface {
    name = 'CreateUsers1787071829874'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`users\` (\`id\` int NOT NULL AUTO_INCREMENT, \`email\` varchar(255) NOT NULL, \`image\` varchar(255) NOT NULL DEFAULT '', \`password\` varchar(255) NOT NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`users\``);
    }

}
