import { create } from 'zustand';

export type DialogChoice = { text: string; onPress: () => void; destructive?: boolean };

type Dialog = { title: string; message: string; choices: DialogChoice[] };

export const useDialogStore = create<{ dialog: Dialog | null }>(() => ({ dialog: null }));

export const showDialog = (dialog: Dialog) => useDialogStore.setState({ dialog });

export const closeDialog = () => useDialogStore.setState({ dialog: null });
