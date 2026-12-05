import { Migration } from "@medusajs/framework/mikro-orm/migrations"

export class Migration20261205152936 extends Migration {

  // Renamed in place: refund ids from Razorpay and PayU are kept.
  override async up(): Promise<void> {
    this.addSql(`alter table if exists "order_cancellation" rename column "razorpay_refund_id" to "provider_refund_id";`)
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "order_cancellation" rename column "provider_refund_id" to "razorpay_refund_id";`)
  }

}
