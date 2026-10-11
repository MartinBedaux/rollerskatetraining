import { MigrationInterface, QueryRunner } from "typeorm";

export class LessonsUpdate11790084600792 implements MigrationInterface {
    name = 'LessonsUpdate11790084600792'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`locationId\` \`locationId\` int NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`title\` \`title\` varchar(255) NOT NULL DEFAULT ''`);
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`description\` \`description\` varchar(255) NOT NULL DEFAULT ''`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`description\` \`description\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`title\` \`title\` varchar(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE \`lessons\` CHANGE \`locationId\` \`locationId\` int NOT NULL`);
    }

}
 