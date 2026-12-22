import { EmptyState } from '@/components/common/empty-state';
import { SkeletonRows } from '@/components/common/skeleton-rows';
import { BackButton } from '@/components/layout/header';
import { ScrollScreen } from '@/components/layout/scroll-screen';
import { UserList } from '@/components/profile/user-list';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { errorMessage } from '@/lib/api';
import { showError } from '@/lib/confirm';
import { answerFollowRequest, useFollowRequests } from '@/store/posts';

export default function FollowRequestsScreen() {
  const { requests, loading, error, reload } = useFollowRequests();

  const answer = (requesterId: string, accept: boolean) =>
    answerFollowRequest(requesterId, accept).catch((e) =>
      showError('Não foi possível responder ao pedido', errorMessage(e))
    );

  return (
    <ScrollScreen title="Pedidos para seguir" left={<BackButton />} className="pt-[18px]">
      {requests.length > 0 && (
        <UserList
          users={requests}
          renderActions={({ id, displayName }) => (
            <>
              <Button
                size="sm"
                label="Aceitar"
                accessibilityLabel={`Aceitar pedido de ${displayName}`}
                onPress={() => answer(id, true)}
              />
              <IconButton
                icon="close"
                size={16}
                strokeWidth={2.6}
                variant="plain"
                className="-mr-1.5"
                label={`Recusar pedido de ${displayName}`}
                onPress={() => answer(id, false)}
              />
            </>
          )}
        />
      )}

      {loading && <SkeletonRows label="A carregar os pedidos" round />}

      {error && requests.length === 0 && (
        <EmptyState
          className="pt-[210px]"
          title="Não foi possível carregar os pedidos"
          action={{ label: 'Tentar novamente', onPress: reload }}
        />
      )}

      {!loading && !error && requests.length === 0 && (
        <EmptyState
          className="pt-[210px]"
          title="Não tens pedidos"
          text="Quando alguém pedir para te seguir, aparece aqui."
        />
      )}
    </ScrollScreen>
  );
}
