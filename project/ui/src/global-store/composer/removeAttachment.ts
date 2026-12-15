import { composerStore } from './composerStore';

export const removeAttachment = (index: number) =>
  composerStore.setState(state => ({ attachments: state.attachments.filter((_, item) => item !== index) }));
