export const STATE_LABEL: Record<string, string> = {
  done: 'Hecho',
  answer: 'Respuesta',
  question: 'Pregunta',
  error: 'Error',
  partial: 'Parcial',
  interrupted: 'Interrumpido',
  pending: 'Pendiente',
  delivered: 'En curso',
  cancelled: 'Cancelado',
};

export const STATE_TONE: Record<string, 'success' | 'error' | 'neutral'> = {
  done: 'success',
  answer: 'success',
  question: 'success',
  error: 'error',
  partial: 'error',
  interrupted: 'error',
};
