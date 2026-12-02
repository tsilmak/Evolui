import { useEffect, useState } from 'react';
import { Keyboard, LayoutAnimation, Platform, type KeyboardEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SHOW_EVENT = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
const HIDE_EVENT = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
const hasSoftKeyboard = Platform.OS !== 'web';

export function useKeyboardHeight() {
  const [height, setHeight] = useState(() =>
    hasSoftKeyboard ? (Keyboard.metrics()?.height ?? 0) : 0
  );
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (!hasSoftKeyboard) return;

    const update = ({ duration }: KeyboardEvent, next: number) => {
      if (duration) LayoutAnimation.configureNext(LayoutAnimation.create(duration, 'keyboard'));
      setHeight(next);
    };

    const subscriptions = [
      Keyboard.addListener(SHOW_EVENT, (e) => update(e, e.endCoordinates.height)),
      Keyboard.addListener(HIDE_EVENT, (e) => update(e, 0)),
    ];

    return () => subscriptions.forEach((s) => s.remove());
  }, []);

  return height > 0 && Platform.OS === 'android' ? height + bottom : height;
}

export function useKeyboardPadding() {
  const keyboardHeight = useKeyboardHeight();

  return Platform.OS === 'android' ? keyboardHeight : 0;
}
