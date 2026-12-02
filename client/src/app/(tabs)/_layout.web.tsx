import { usePathname } from 'expo-router';
import { Tabs, TabList, TabSlot, TabTrigger } from 'expo-router/ui';
import { Pressable, View } from 'react-native';

import Ionicons from '@/components/common/ionicons';
import { Text } from '@/components/ui/text';
import { ActiveMiniBar } from '@/components/workout/active/active-mini-bar';
import { TABS } from '@/lib/tabs';
import { cn } from '@/lib/utils';

export default function RouteLayout() {
  const pathname = usePathname();
  const activeTab = pathname.split('/')[1] || 'home';

  return (
    <Tabs>
      <View className="flex-1 bg-background">
        <TabSlot />
      </View>
      <TabList asChild style={{ justifyContent: 'center' }}>
        <View className="gap-2 border-t border-border bg-background px-3 py-1.5">
          {TABS.map(({ name, label, icon }) => {
            const isActive = activeTab === name;
            const color = isActive ? 'text-foreground' : 'text-muted-foreground';

            return (
              <TabTrigger key={name} name={name} href={`/${name}`} asChild>
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={label}
                  style={{ flexDirection: 'column' }}
                  className={cn(
                    'max-w-56 flex-1 items-center justify-center gap-1 rounded-xl py-2 hover:bg-accent',
                    isActive && 'bg-accent'
                  )}>
                  <Ionicons
                    name={isActive ? icon : `${icon}-outline`}
                    size={22}
                    className={color}
                  />
                  <Text className={cn('text-sm font-semibold', color)}>{label}</Text>
                </Pressable>
              </TabTrigger>
            );
          })}
        </View>
      </TabList>
      <ActiveMiniBar />
    </Tabs>
  );
}
