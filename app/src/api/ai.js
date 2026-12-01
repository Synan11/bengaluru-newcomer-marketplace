import { apiRequest } from './client';

export async function sendChatMessage(message, history = [], context = {}) {
  return await apiRequest('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history, context })
  });
}

export async function getAiAgentStatus() {
  return await apiRequest('/ai/status', {
    method: 'GET'
  });
}

export async function confirmAiBooking(bookingPayload) {
  return await apiRequest('/ai/confirm-booking', {
    method: 'POST',
    body: JSON.stringify(bookingPayload)
  });
}
