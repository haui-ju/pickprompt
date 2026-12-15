import { session } from '../session/session';

export const giveUpRequest = async (id: string) => {
  await session.connection.giveUp(id).catch(() => false);
};
