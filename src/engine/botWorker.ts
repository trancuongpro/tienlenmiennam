import { BotDecisionInput, computeBestBotMove } from './botAI';

self.onmessage = (event: MessageEvent<{ requestId: string; payload: BotDecisionInput }>) => {
  const { requestId, payload } = event.data;
  const move = computeBestBotMove(payload);
  self.postMessage({ requestId, move });
};
