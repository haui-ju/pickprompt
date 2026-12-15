import { outcomeStore } from './outcomeStore';

export const dismissOutcome = () =>
  outcomeStore.setState({ result: undefined, live: undefined, cardTarget: undefined });
