import { MigrationInterface, QueryRunner } from "typeorm";

export class LocationRemarks1794220112443 implements MigrationInterface {
    name = 'LocationRemarks1794220112443'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`location\` ADD \`remarks\` varchar(255) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`location\` DROP COLUMN \`remarks\``);
    }

}
