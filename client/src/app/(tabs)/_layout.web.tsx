import { usePathname } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { FloatingMiniBar } from '@/components/workout/active/mini-bar';
import { TABS } from '@/lib/tabs';
import { cn } from '@/lib/utils';

export default function RouteLayout() {
  const activeTab = usePathname().split('/')[1] || 'home';

  return (
    <Tabs>
      <View className="flex-1 bg-background">
        <TabSlot style={{ flex: 1 }} />
      </View>
      <TabList asChild>
        <View className="h-20 border-t border-separator bg-card px-3 pt-1.5">
          {TABS.map(({ name, label, icon }) => {
            const isActive = activeTab === name;

            return (
              <TabTrigger key={name} name={name} href={`/${name}`} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={label}
                  className="group flex-1 items-center"
                  style={{ flexDirection: 'column', justifyContent: 'flex-start', gap: 3 }}>
                  <View
                    className={cn(
                      'h-8 w-16 items-center justify-center rounded-full group-hover:bg-fill',
                      isActive && 'bg-indicator'
                    )}>
                    <Icon name={icon} size={25} color={isActive ? 'primary' : 'foreground'} />
                  </View>
                  <Text className={cn('text-xs font-medium', isActive && 'font-bold text-primary')}>
                    {label}
                  </Text>
                </Pressable>
              </TabTrigger>
            );
          })}
        </View>
      </TabList>
      <FloatingMiniBar />
    </Tabs>
  );
}
