import { apiClient } from '@/lib/api/client';
import type {
  CreatePaymentResponse,
  PurchaseStatusResponse,
} from '@/types/payment';

export async function createPayment(
  shopPackageId: number,
): Promise<CreatePaymentResponse> {
  const response = await apiClient('/payments', {
    method: 'POST',
    body: JSON.stringify({
      shopPackageId,
    }),
  });

  return response.json();
}

export async function getPurchaseStatus(
  purchaseId: number,
): Promise<PurchaseStatusResponse> {
  const response = await apiClient(
    `/payments/purchases/${purchaseId}`,
  );

  return response.json();
}

export async function simulateMockPayment(
  purchaseId: number,
  result: 'success' | 'fail',
): Promise<void> {
  await apiClient(`/payments/mock/${purchaseId}/${result}`, {
    method: 'POST',
  });
}