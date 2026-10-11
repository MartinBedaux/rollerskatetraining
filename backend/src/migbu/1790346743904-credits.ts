import { MigrationInterface, QueryRunner } from "typeorm";

export class Credits1790346743904 implements MigrationInterface {
    name = 'Credits1790346743904'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`credit_balance\` (\`userId\` int NOT NULL, \`credits\` int NOT NULL DEFAULT '0', \`updatedAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), PRIMARY KEY (\`userId\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`credit_purchases\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`amount\` int NOT NULL, \`amountInCents\` int NOT NULL, \`status\` enum ('pending', 'completed', 'failed', 'refunded') NOT NULL, \`paymentProviderId\` varchar(255) NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_b84c1553df6c407bae4dc92ba1\` (\`paymentProviderId\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`credit_transactions\` (\`id\` int NOT NULL AUTO_INCREMENT, \`userId\` int NOT NULL, \`amount\` int NOT NULL, \`type\` enum ('purchase', 'lesson_attendance', 'lesson_cancellation_refund', 'refund', 'adjustment') NOT NULL, \`purchaseId\` int NULL, \`lessonId\` int NULL, \`createdAt\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`credit_balance\` ADD CONSTRAINT \`FK_78597df746acbf41080a131645c\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`credit_purchases\` ADD CONSTRAINT \`FK_38b14a50c0e054ca91137c123fc\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_2121be176f72337ccf7cc4ef04e\` FOREIGN KEY (\`userId\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_c346f060f01469d2985afd36afb\` FOREIGN KEY (\`purchaseId\`) REFERENCES \`credit_purchases\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` ADD CONSTRAINT \`FK_59bcfe6be9a3e51b4dbd40d3d72\` FOREIGN KEY (\`lessonId\`) REFERENCES \`lessons\`(\`id\`) ON DELETE SET NULL ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_59bcfe6be9a3e51b4dbd40d3d72\``);
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_c346f060f01469d2985afd36afb\``);
        await queryRunner.query(`ALTER TABLE \`credit_transactions\` DROP FOREIGN KEY \`FK_2121be176f72337ccf7cc4ef04e\``);
        await queryRunner.query(`ALTER TABLE \`credit_purchases\` DROP FOREIGN KEY \`FK_38b14a50c0e054ca91137c123fc\``);
        await queryRunner.query(`ALTER TABLE \`credit_balance\` DROP FOREIGN KEY \`FK_78597df746acbf41080a131645c\``);
        await queryRunner.query(`DROP TABLE \`credit_transactions\``);
        await queryRunner.query(`DROP INDEX \`IDX_b84c1553df6c407bae4dc92ba1\` ON \`credit_purchases\``);
        await queryRunner.query(`DROP TABLE \`credit_purchases\``);
        await queryRunner.query(`DROP TABLE \`credit_balance\``);
    }

}
