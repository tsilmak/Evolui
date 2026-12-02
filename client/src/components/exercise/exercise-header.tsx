import Ionicons from '@/components/common/ionicons';
import { OptionsMenu } from '@/components/common/options-menu';
import { ExerciseListItem } from '@/components/exercise/exercise-list-item';
import { useOpenReorder } from '@/components/exercise/exercise-reorder';
import { confirmAction } from '@/lib/confirm';
import { deleteIcon, duplicateIcon, reorderIcon } from '@/lib/icons';
import { openExercise } from '@/lib/navigation';
import type { Exercise } from '@/store/types';

type ExerciseHeaderProps = {
  exercise: Exercise;
  index: number;
  subtitle?: string;
  primary?: boolean;
  onDuplicate?: () => void;
  onRemove: () => void;
};

export function ExerciseHeader({
  exercise: { catalogId, name, imgURL },
  index,
  subtitle,
  primary,
  onDuplicate,
  onRemove,
}: ExerciseHeaderProps) {
  const openReorder = useOpenReorder();

  return (
    <ExerciseListItem
      className="px-4"
      titleClassName={primary ? 'text-xl font-semibold text-primary' : undefined}
      imgURL={imgURL}
      name={name}
      subtitle={subtitle}
      onPress={() => openExercise(catalogId)}
      onLongPress={() => openReorder(index)}>
      <OptionsMenu
        label={`Opções de ${name}`}
        actions={[
          {
            id: 'reorder',
            title: 'Reordenar exercícios',
            image: reorderIcon,
            onPress: () => openReorder(index),
          },
          {
            id: 'duplicate',
            title: 'Duplicar exercício',
            image: duplicateIcon,
            attributes: { hidden: !onDuplicate },
            onPress: () => onDuplicate?.(),
          },
          {
            id: 'remove',
            title: 'Remover exercício',
            image: deleteIcon,
            attributes: { destructive: true },
            onPress: () =>
              confirmAction(
                'Remover exercício',
                `Queres remover "${name}" do treino?`,
                'Remover',
                onRemove
              ),
          },
        ]}>
        <Ionicons
          name={primary ? 'ellipsis-vertical' : 'ellipsis-horizontal'}
          size={20}
          className={primary ? 'text-primary' : 'text-foreground'}
        />
      </OptionsMenu>
    </ExerciseListItem>
  );
}
