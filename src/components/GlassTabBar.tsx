import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Glass } from './Glass';
import { Icon, IconName } from './Icon';
import { Txt } from './Txt';
import { Tappable } from './Tappable';
import { useL } from '../i18n/LangProvider';
import { colors } from '../theme/theme';
import type { I18nKey } from '../i18n/strings';

const TABS: { name: string; icon: IconName; key: I18nKey }[] = [
  { name: 'home', icon: 'home', key: 'tab_home' },
  { name: 'sales', icon: 'store', key: 'tab_sales' },
  { name: 'rent', icon: 'tractor', key: 'tab_rent' },
  { name: 'cold', icon: 'snow', key: 'tab_cold' },
  { name: 'me', icon: 'user', key: 'tab_me' },
];

/* ui.jsx BottomNav — floating glass tab bar, as a React Navigation custom tabBar. */
export function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { t } = useL();
  return (
    <View style={[styles.wrap, { paddingBottom: 8 + Math.max(insets.bottom, 10) }]} pointerEvents="box-none">
      <LinearGradient
        colors={['transparent', 'rgba(4,16,11,0.85)']}
        locations={[0, 0.55]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <Glass strong style={[styles.bar, { boxShadow: '0px 12px 30px -10px rgba(0,0,0,0.6)' } as any]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const tab = TABS.find((tb) => tb.name === route.name) ?? TABS[0];
          const onPress = () => {
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
          };
          return (
            <Tappable key={route.key} onPress={onPress} style={styles.tab}>
              <View style={[styles.iconWrap, { backgroundColor: focused ? 'rgba(67,224,140,0.16)' : 'transparent' }]}>
                <Icon name={tab.icon} size={22} color={focused ? colors.lime : colors.txMut} stroke={focused ? 2.2 : 1.9} />
              </View>
              <Txt weight={focused ? 700 : 600} size={10} color={focused ? colors.lime : colors.txMut} align="center">
                {t(tab.key)}
              </Txt>
            </Tappable>
          );
        })}
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 14, paddingTop: 10 },
  bar: { flexDirection: 'row', borderRadius: 24, paddingHorizontal: 6, paddingVertical: 8 },
  tab: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 4 },
  iconWrap: { width: 42, height: 30, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
