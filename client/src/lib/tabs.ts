export const TABS = [
  { name: 'home', label: 'Feed', icon: 'home', image: require('../../assets/tabs/home.png') },
  {
    name: 'treino',
    label: 'Treino',
    icon: 'dumbbell',
    image: require('../../assets/tabs/dumbbell.png'),
  },
  {
    name: 'perfil',
    label: 'Perfil',
    icon: 'person',
    image: require('../../assets/tabs/person.png'),
  },
] as const;
