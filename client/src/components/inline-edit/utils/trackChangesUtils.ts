import { trackCommands, TrackChangesStatus } from '@manuscripts/track-changes-plugin';

export const acceptAllChanges = (html: string) => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  doc.querySelectorAll('del').forEach((el) => el.remove());

  doc.querySelectorAll('ins').forEach((el) => {
    const textNode = document.createTextNode(el.textContent ?? '');
    if (el.parentNode) {
      el.parentNode.replaceChild(textNode, el);
    }
  });

  return doc.body.innerHTML;
};

export const runWithoutTracking = (
  editor: any,
  isTracking: boolean,
  setIsTracking: (value: boolean) => void, //eslint-disable-line
  action: () => void
) => {
  if (!editor) return;

  let wasTracking = isTracking;
  if (wasTracking) {
    trackCommands.setTrackingStatus(TrackChangesStatus.disabled)(editor.state, editor.view.dispatch, editor.view);
    setIsTracking(false);
  }

  try {
    action();
  } finally {
    if (wasTracking) {
      trackCommands.setTrackingStatus(TrackChangesStatus.enabled)(editor.state, editor.view.dispatch, editor.view);
      setIsTracking(true);
    }
  }
};
