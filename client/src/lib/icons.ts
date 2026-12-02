import { Icon } from '@expo/ui';

export const editIcon = Icon.select({
  ios: 'pencil',
  android: import('@expo/material-symbols/edit.xml'),
});

export const duplicateIcon = Icon.select({
  ios: 'doc.on.doc',
  android: import('@expo/material-symbols/content_copy.xml'),
});

export const deleteIcon = Icon.select({
  ios: 'trash',
  android: import('@expo/material-symbols/delete.xml'),
});

export const unfollowIcon = Icon.select({
  ios: 'person.badge.minus',
  android: import('@expo/material-symbols/person_remove.xml'),
});

export const reorderIcon = Icon.select({
  ios: 'arrow.up.arrow.down',
  android: import('@expo/material-symbols/swap_vert.xml'),
});
