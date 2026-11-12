import { apiClient } from '../client';
import type { AddAttendeeResult } from '../../../types/add-attendee-result';
import { AddToWaitingListResult } from '../../../types/add-to-wating-list-result';
import { CancelAttendeeResult } from '../../../types/cancel-attendee.result';
import { CancelWaitingListResult } from '../../../types/cancel-wating-list';

// export async function getLesson(id: string) {
//   const response = await apiClient(`/lessons/${id}`);

//   return response.json();
// }

export async function attendLesson(lessonId: number): Promise<AddAttendeeResult> {
  const response = await apiClient(`/addattendee`, {
    method: 'POST',
    body: JSON.stringify({
      lessonId,
    }),
  });

  const data: { result: AddAttendeeResult } = await response.json();

  return data.result;
}

export async function cancelAttendee(lessonId: number): Promise<CancelAttendeeResult> {
  const response = await apiClient(`/cancelattendee`, {
    method: 'POST',
    body: JSON.stringify({
      lessonId,
    }),
  });

  const data: { result: CancelAttendeeResult } = await response.json();

  return data.result;
}

export async function addToWaitingList(lessonId: number): Promise<AddToWaitingListResult> {
  const response = await apiClient(`/addtowaitinglist`, {
    method: 'POST',
    body: JSON.stringify({
      lessonId,
    }),
  });

  const data: { result: AddToWaitingListResult } = await response.json();

  return data.result;
}

export async function cancelWaitingList(lessonId: number): Promise<CancelWaitingListResult> {
  const response = await apiClient(`/cancelwaitinglist`, {
    method: 'POST',
    body: JSON.stringify({
      lessonId,
    }),
  });

  const data: { result: CancelWaitingListResult } = await response.json();
  
  return data.result;
}
