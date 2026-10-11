import { MigrationInterface, QueryRunner } from "typeorm";

export class LessonNameUpdate1790088379598 implements MigrationInterface {
    name = 'LessonNameUpdate1790088379598'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`startDateTime\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`endDateTime\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`locationId\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`start_date_time\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`end_date_time\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`location_id\` int NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`location_id\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`end_date_time\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`start_date_time\``);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`locationId\` int NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`endDateTime\` datetime NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`startDateTime\` datetime NOT NULL`);
    }

}
