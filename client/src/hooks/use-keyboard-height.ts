import { useEffect, useState } from 'react';
import {
  Dimensions,
  Keyboard,
  LayoutAnimation,
  Platform,
  type KeyboardEvent,
  type KeyboardMetrics,
} from 'react-native';

const SHOW_EVENT = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const HIDE_EVENT = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
const hasSoftKeyboard = Platform.OS !== 'web';

export function useKeyboardHeight() {
  const [height, setHeight] = useState(() => (hasSoftKeyboard ? heightOf(Keyboard.metrics()) : 0));

  useEffect(() => {
    if (!hasSoftKeyboard) return;

    const update = ({ duration }: KeyboardEvent, next: number) => {
      if (duration) LayoutAnimation.configureNext(LayoutAnimation.create(duration, 'keyboard'));
      setHeight(next);
    };

    const subscriptions = [
      Keyboard.addListener(SHOW_EVENT, (e) => update(e, heightOf(e.endCoordinates))),
      Keyboard.addListener(HIDE_EVENT, (e) => update(e, 0)),
    ];

    return () => subscriptions.forEach((s) => s.remove());
  }, []);

  return height;
}

export function useKeyboardPadding() {
  const keyboardHeight = useKeyboardHeight();

  return Platform.OS === 'android' ? keyboardHeight : 0;
}

function heightOf(keyboard?: KeyboardMetrics | null) {
  if (!keyboard) return 0;
  if (Platform.OS === 'ios') return keyboard.height;
  return Dimensions.get('screen').height - keyboard.screenY;
}
