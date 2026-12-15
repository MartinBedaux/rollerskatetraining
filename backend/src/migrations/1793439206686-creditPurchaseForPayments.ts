import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreditPurchaseForPayments1793439206686 implements MigrationInterface {
  name = 'CreditPurchaseForPayments1793439206686';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` ADD \`shop_package_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` ADD \`payment_provider\` varchar(50) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` DROP COLUMN \`payment_provider\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`credit_purchases\` DROP COLUMN \`shop_package_id\``,
    );
  }
}
