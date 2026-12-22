import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { OptionsMenu, type MenuOption } from '@/components/common/options-menu';
import { ExerciseImage } from '@/components/exercise/exercise-image';
import { Card, Separator } from '@/components/ui/card';
import { Icon } from '@/components/ui/icon';
import { Heading, Text } from '@/components/ui/text';
import { confirmAction } from '@/lib/confirm';
import { openExercise } from '@/lib/navigation';
import { cn } from '@/lib/utils';
import type { Exercise } from '@/store/types';

type ExerciseCardProps = {
  exercise: Exercise;
  detail: ReactNode;
  extraOption?: MenuOption;
  canAddSet: boolean;
  onAddSet: () => void;
  onReorder: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
  children: ReactNode;
};

export function ExerciseCard({
  exercise: { catalogId, name, imgURL },
  detail,
  extraOption,
  canAddSet,
  onAddSet,
  onReorder,
  onDuplicate,
  onRemove,
  children,
}: ExerciseCardProps) {
  const confirmRemove = () =>
    confirmAction('Remover exercício', `Queres remover “${name}”?`, 'Remover', onRemove);

  return (
    <Card>
      <View className="flex-row items-center pb-2 pl-3.5 pr-2 pt-3">
        <View className="flex-1 flex-row items-center gap-3">
          <Pressable
            className="absolute inset-0 rounded-xl active:bg-fill"
            accessibilityRole="button"
            accessibilityLabel={`Ver ${name}`}
            onPress={() => openExercise(catalogId)}
          />
          <View pointerEvents="none">
            <ExerciseImage uri={imgURL} className="size-11" />
          </View>
          <View className="flex-1" pointerEvents="box-none">
            <View pointerEvents="none">
              <Heading className="text-xl" numberOfLines={1}>
                {name}
              </Heading>
            </View>
            {detail}
          </View>
        </View>

        <OptionsMenu
          label={`Opções de ${name}`}
          width={270}
          className="size-11 items-center justify-center"
          options={[
            { title: 'Reordenar exercícios', icon: 'reorder', onPress: onReorder },
            { title: 'Duplicar exercício', icon: 'duplicate', onPress: onDuplicate },
            ...(extraOption ? [extraOption] : []),
            {
              title: 'Remover exercício',
              icon: 'trash',
              destructive: true,
              onPress: confirmRemove,
            },
          ]}>
          <Icon name="dots" color="muted" />
        </OptionsMenu>
      </View>

      {children}

      <Separator inset={16} />
      <Pressable
        className="h-[50px] items-center justify-center active:bg-fill"
        accessibilityRole="button"
        accessibilityLabel={`Adicionar série a ${name}`}
        accessibilityState={{ disabled: !canAddSet }}
        disabled={!canAddSet}
        onPress={onAddSet}>
        <Text className={cn(canAddSet ? 'text-primary' : 'text-muted')}>Adicionar série</Text>
      </Pressable>
    </Card>
  );
}
