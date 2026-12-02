import { View } from 'react-native';

import { ActiveBody } from '@/components/workout/active/active-body';
import { ActiveHeader } from '@/components/workout/active/active-header';
import { RestTimer } from '@/components/workout/active/rest-timer';
import { SetKeyboardBar } from '@/components/workout/sets/set-keyboard';
import { useKeyboardPadding } from '@/hooks/use-keyboard-height';
import { useStableHeaderHeight } from '@/hooks/use-stable-header-height';

export default function ActiveWorkoutScreen() {
  const headerHeight = useStableHeaderHeight();
  const keyboardPadding = useKeyboardPadding();

  return (
    <View
      className="flex-1 bg-background"
      style={{ paddingTop: headerHeight, paddingBottom: keyboardPadding }}>
      <ActiveHeader />
      <ActiveBody />
      <RestTimer />
      <SetKeyboardBar />
    </View>
  );
}
