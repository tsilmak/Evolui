# App

App em React Native (Expo) e TypeScript. Corre no Android e no iOS com o Expo Go, e no browser.

## Correr

Precisa da API a correr (ver [`backend/README.md`](../backend/README.md)).

```bash
cd client
npm install
npx expo start
```

Lê o QR code com o Expo Go ou carrega em `w` para abrir no browser. A app liga-se à API na porta 8080 do computador onde corre o Expo. Para usar outro endereço, define `EXPO_PUBLIC_API_URL`.

## Pastas

```
src/app/          ecrãs (cada ficheiro é uma rota do expo-router)
src/components/   componentes
src/store/        estado (Zustand) e pedidos à API
src/lib/          funções auxiliares
src/hooks/        hooks partilhados
```

Os componentes base em `components/ui/` (botão, texto, cartão) vêm do React Native Reusables.

## Notas

- Os ecrãs não chamam a API diretamente. Usam as funções das stores, por exemplo `loadFeed` ou `saveRoutine`.
- O treino a decorrer fica guardado no telemóvel, por isso não se perde se a app fechar.
- Os ficheiros `.web.tsx` são versões de um componente só para o browser.
