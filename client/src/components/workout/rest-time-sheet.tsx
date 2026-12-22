import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { ITEM_HEIGHT, WheelPicker } from '@/components/common/wheel-picker';
import { Button } from '@/components/ui/button';
import { Heading, Text } from '@/components/ui/text';
import { useScreenInsets } from '@/hooks/use-screen-insets';

const MINUTES = Array.from({ length: 11 }, (_, i) => String(i));
const SECONDS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

type RestTimeSheetProps = {
  visible: boolean;
  value: number;
  onSave: (seconds: number) => void;
  onClose: () => void;
};

export function RestTimeSheet({ visible, onClose, ...props }: RestTimeSheetProps) {
  return (
    <Modal
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable className="flex-1 bg-black/[0.24]" accessibilityLabel="Fechar" onPress={onClose} />
      <Sheet onClose={onClose} {...props} />
    </Modal>
  );
}

function Sheet({ value, onSave, onClose }: Omit<RestTimeSheetProps, 'visible'>) {
  const { bottom } = useScreenInsets();
  const [minutes, setMinutes] = useState(Math.floor(value / 60));
  const [seconds, setSeconds] = useState(value % 60);

  const save = () => {
    onSave(minutes * 60 + seconds);
    onClose();
  };

  return (
    <View
      className="absolute inset-x-2 bottom-2 rounded-[40px] bg-surface px-[18px] pt-2.5"
      style={{ paddingBottom: Math.max(bottom - 8, 20) }}>
      <View className="h-[5px] w-9 self-center rounded-full bg-separator" />
      <Heading className="mt-3.5 text-center text-xl">Tempo de descanso</Heading>

      <View className="mb-4 mt-3 flex-row items-center justify-center gap-1">
        <View
          className="absolute inset-x-0 rounded-full bg-track"
          style={{ height: ITEM_HEIGHT }}
        />
        <WheelPicker label="Minutos" items={MINUTES} index={minutes} onChange={setMinutes} />
        <Text className="w-11 font-medium text-muted">min</Text>
        <WheelPicker
          label="Segundos"
          items={SECONDS}
          index={seconds / 5}
          onChange={(index) => setSeconds(index * 5)}
        />
        <Text className="w-5 font-medium text-muted">s</Text>
      </View>

      <Button label="Guardar" onPress={save} />
    </View>
  );
}
