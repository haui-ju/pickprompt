import { describeElement, type Found } from '../../lib/pick';
import { draftStore } from '../draft/draftStore';
import { threadStore } from '../thread/threadStore';
import { locateSource } from './locateSource';
import { pickStore } from './pickStore';

export const selectElement = (element: Element, found?: Found) => {
  const described = describeElement(element, found?.selection);
  threadStore.getState().close();
  draftStore.setState({ editing: undefined });
  const locating = locateSource(element);
  pickStore.setState({
    picked: element,
    range: found?.range,
    box: found?.box,
    area: false,
    target: described,
    picking: false,
    composing: true,
    locating,
  });
  void locating?.then(source => {
    if (source && pickStore.getState().picked === element) pickStore.setState({ target: { ...described, source } });
  });
};
