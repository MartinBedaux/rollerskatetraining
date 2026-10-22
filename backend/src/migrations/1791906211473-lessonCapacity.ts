import { MigrationInterface, QueryRunner } from "typeorm";

export class LessonCapacity1791906211473 implements MigrationInterface {
    name = 'LessonCapacity1791906211473'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` ADD \`capacity\` int NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` DROP COLUMN \`capacity\``);
    }

}
