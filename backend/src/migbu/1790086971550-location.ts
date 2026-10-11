import { MigrationInterface, QueryRunner } from "typeorm";

export class Location1790086971550 implements MigrationInterface {
    name = 'Location1790086971550'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`location_entity\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`street\` varchar(255) NULL, \`number\` varchar(255) NULL, \`postal_code\` varchar(255) NULL, \`city\` varchar(255) NULL, \`capacity\` varchar(255) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE \`location_entity\``);
    }

}
