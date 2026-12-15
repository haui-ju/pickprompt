import { describeElement, type Found } from '../../lib/pick';
import { draftStore } from '../draft/draftStore';
import { saveEditing } from '../draft/saveEditing';
import { locateSource } from './locateSource';
import { pickStore } from './pickStore';

export const pinElement = (element: Element, found?: Found) => {
  saveEditing();
  const locating = locateSource(element);
  draftStore.setState(state => ({
    drafts: [
      ...state.drafts,
      {
        element,
        target: describeElement(element, found?.selection),
        text: '',
        template: state.mode === 'single' ? state.drafts[0]?.template : undefined,
        attachments: [],
        locating,
      },
    ],
  }));
  void locating?.then(source => source && draftStore.getState().applySource(element, source));
  pickStore.setState({ composing: false });
};
