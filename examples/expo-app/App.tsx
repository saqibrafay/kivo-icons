import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';
// Import icons one by one. Metro keeps the whole library when it is imported from the package root.
import ArrowRight from '@kivo-icons/react-native/icons/ArrowRight';
import Calendar from '@kivo-icons/react-native/icons/Calendar';
import Camera from '@kivo-icons/react-native/icons/Camera';
import Clock from '@kivo-icons/react-native/icons/Clock';
import Copy from '@kivo-icons/react-native/icons/Copy';
import Download from '@kivo-icons/react-native/icons/Download';
import Home from '@kivo-icons/react-native/icons/Home';
import Lock from '@kivo-icons/react-native/icons/Lock';
import Menu from '@kivo-icons/react-native/icons/Menu';
import Search from '@kivo-icons/react-native/icons/Search';
import type { Variant } from '@kivo-icons/react-native';
import { Bell, Heart, Wallet, type MotionHandle } from '@kivo-icons/react-native/motion';

const STYLES: Variant[] = ['rounded', 'sharp', 'solid', 'duotone'];
const CHECKPOINTS = [0, 0.25, 0.5, 0.75, 1];
const all = Object.entries({ ArrowRight, Calendar, Camera, Clock, Copy, Download, Home, Lock, Menu, Search });

export default function App() {
  const dark = useColorScheme() === 'dark';
  const ink = dark ? '#fbf5f7' : '#251d20';
  const surface = { backgroundColor: dark ? '#241f26' : '#ffffff' };
  const [variant, setVariant] = useState<Variant>('rounded');
  const wallet = useRef<MotionHandle>(null);
  const bell = useRef<MotionHandle>(null);
  const heart = useRef<MotionHandle>(null);
  const refs = [wallet, bell, heart];

  return (
    <ScrollView style={{ backgroundColor: dark ? '#171318' : '#fbf7ef' }} contentContainerStyle={styles.page}>
      <Text style={[styles.title, { color: ink }]} accessibilityRole="header">Kivo Icons</Text>
      <Text style={[styles.body, { color: ink }]}>Tap an icon to play it, or hold every icon at one point in its timeline.</Text>
      <View style={styles.row}>
        <View style={[styles.tile, surface]}><Wallet ref={wallet} animation="card-slide" size={72} color={ink} label="Play wallet card slide" testID="wallet" /></View>
        <View style={[styles.tile, surface]}><Bell ref={bell} animation="ring" size={72} color={ink} label="Play bell ring" testID="bell" /></View>
        <View style={[styles.tile, surface]}><Heart ref={heart} animation="beat" size={72} color={ink} label="Play heart beat" testID="heart" /></View>
      </View>
      <View style={styles.row}>
        {CHECKPOINTS.map((p) => (
          <Pressable key={p} accessibilityRole="button" style={[styles.button, surface]} onPress={() => refs.forEach((r) => r.current?.seek(p))}>
            <Text style={{ color: ink, fontSize: 16 }}>{p * 100}%</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        {STYLES.map((s) => (
          <Pressable key={s} accessibilityRole="button" accessibilityState={{ selected: s === variant }} onPress={() => setVariant(s)} style={[styles.button, surface, s === variant && styles.selected]}>
            <Text style={{ color: s === variant ? '#ffffff' : ink, fontSize: 16 }}>{s}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.grid}>
        {all.map(([name, Icon]) => (
          <View key={name} style={[styles.cell, surface]}>
            <Icon variant={variant} size={32} color={ink} />
            <Text style={{ color: ink, textAlign: 'center' }}>{name.replace(/([a-z])([A-Z])/g, '$1 $2')}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingTop: 72, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 36, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 24 },
  row: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 128, borderRadius: 12 },
  button: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 8 },
  selected: { backgroundColor: '#881c3b' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: '31%', flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 12, height: 112, borderRadius: 12 },
});
