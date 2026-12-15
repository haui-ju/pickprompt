import { templateStore } from './templateStore';

export const stylesFor = (template?: string) => {
  const { templates } = templateStore.getState();
  return templates.find(item => (template ? item.key === template : item.default))?.styles;
};
