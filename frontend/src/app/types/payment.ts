export enum CreditPurchaseStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  FAILED = 'failed',
  REFUNDED = 'refunded',
}

export interface CreatePaymentResponse {
  purchaseId: number;
  checkoutUrl: string;
}

export interface PurchaseStatusResponse {
  purchaseId: number;
  status: CreditPurchaseStatus;
  credits: number;
  amountInCents: number;
  createdAt: string;
}