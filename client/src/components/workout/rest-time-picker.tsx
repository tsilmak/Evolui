import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ITEM_HEIGHT, WheelPicker } from '@/components/common/wheel-picker';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';

const MINUTES = Array.from({ length: 11 }, (_, i) => String(i));
const SECONDS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));

type RestTimePickerProps = { value: number; onChange: (seconds: number) => void };

export function RestTimePicker({ value, onChange }: RestTimePickerProps) {
  const [open, setOpen] = useState(false);
  const [total, setTotal] = useState(value);
  const { bottom } = useSafeAreaInsets();

  const show = () => {
    setTotal(value);
    setOpen(true);
  };

  const close = () => setOpen(false);

  const save = () => {
    onChange(total);
    close();
  };

  return (
    <View className="items-start px-4">
      <Button variant="ghost" size="sm" className="-ml-3" onPress={show}>
        <Text className="text-[15px] text-primary">Tempo de descanso: {formatRestTime(value)}</Text>
      </Button>

      <Modal
        visible={open}
        transparent
        statusBarTranslucent
        animationType="fade"
        onRequestClose={close}>
        <View className="flex-1 justify-end">
          <Pressable
            className="absolute inset-0 bg-black/40"
            accessibilityLabel="Fechar"
            onPress={close}
          />

          <View
            className="gap-6 rounded-t-3xl border-t border-border bg-card px-6 pt-6"
            style={{ paddingBottom: bottom + 16 }}>
            <View className="items-center gap-1">
              <Text className="text-xl font-semibold">Tempo de descanso</Text>
              <Text className="text-lg text-muted-foreground">{formatRestTime(total)}</Text>
            </View>

            <View className="flex-row items-center justify-center">
              <View
                className="absolute inset-x-0 rounded-xl bg-muted"
                style={{ height: ITEM_HEIGHT }}
              />
              <WheelPicker
                items={MINUTES}
                index={Math.floor(total / 60)}
                onChange={(i) => setTotal((t) => i * 60 + (t % 60))}
              />
              <Unit>min</Unit>
              <WheelPicker
                items={SECONDS}
                index={(total % 60) / 5}
                onChange={(i) => setTotal((t) => t - (t % 60) + i * 5)}
              />
              <Unit>s</Unit>
            </View>

            <Button size="lg" onPress={save}>
              <Text className="text-lg">Guardar</Text>
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function formatRestTime(total: number) {
  if (!total) return 'Desligado';
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (!seconds) return `${minutes}min`;
  if (!minutes) return `${seconds}s`;
  return `${minutes}min ${seconds}s`;
}

function Unit({ children }: { children: string }) {
  return <Text className="w-12 text-lg font-medium text-muted-foreground">{children}</Text>;
}
