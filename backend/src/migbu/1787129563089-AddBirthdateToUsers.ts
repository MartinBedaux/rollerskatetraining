import { MigrationInterface, QueryRunner } from "typeorm";

export class AddBirthdateToUsers1787129563089 implements MigrationInterface {
    name = 'AddBirthdateToUsers1787129563089'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`birth_date\` date NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`birth_date\``);
    }

}
