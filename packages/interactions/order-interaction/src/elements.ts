import { QtiOrderInteraction } from './qti-order-interaction';
import { QtiOrderInteractionSlots } from './qti-order-interaction-slots';

export const elements = [
  { tag: 'qti-order-interaction', ctor: QtiOrderInteraction },
  { tag: 'qti-order-interaction-slots', ctor: QtiOrderInteractionSlots }
] as const;

export { QtiOrderInteraction, QtiOrderInteractionSlots };
