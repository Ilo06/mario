import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Direction = 'up' | 'down' | 'left' | 'right';

function DPadButton({
  direction,
  onPress,
  style,
}: {
  direction: Direction;
  onPress: (d: Direction) => void;
  style: object;
}) {
  const arrows: Record<Direction, string> = { up: '▲', down: '▼', left: '◀', right: '▶' };
  return (
    <Pressable
      onPress={() => onPress(direction)}
      style={({ pressed }) => [styles.dpadArm, style, pressed && styles.dpadPressed]}>
      <Text style={styles.dpadArrow}>{arrows[direction]}</Text>
    </Pressable>
  );
}

function ActionButton({
  label,
  onPress,
  style,
}: {
  label: string;
  onPress: (l: string) => void;
  style?: object;
}) {
  return (
    <View style={[styles.actionWrapper, style]}>
      <Pressable
        onPress={() => onPress(label)}
        style={({ pressed }) => [styles.actionButton, pressed && styles.actionPressed]}
      />
      <Text style={styles.actionLabel}>{label}</Text>
    </View>
  );
}

export default function ConsoleScreen() {
  const [lastInput, setLastInput] = useState('—');

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.console}>
          <View style={styles.screenBezel}>
            <Text style={styles.bezelText}>DOT MATRIX WITH STEREO SOUND</Text>
            <View style={styles.screen}>
              <Image
                source={require('@/assets/images/game-screen.png')}
                style={styles.gameImage}
                contentFit="cover"
              />
            </View>
            <Text style={styles.lastInput}>Last input : {lastInput}</Text>
          </View>

          <View style={styles.controls}>
            <View style={styles.dpad}>
              <DPadButton direction="up" onPress={setLastInput} style={styles.dpadUp} />
              <DPadButton direction="left" onPress={setLastInput} style={styles.dpadLeft} />
              <View style={styles.dpadCenter} />
              <DPadButton direction="right" onPress={setLastInput} style={styles.dpadRight} />
              <DPadButton direction="down" onPress={setLastInput} style={styles.dpadDown} />
            </View>

            <View style={styles.actions}>
              <ActionButton label="B" onPress={setLastInput} style={styles.buttonB} />
              <ActionButton label="A" onPress={setLastInput} style={styles.buttonA} />
            </View>
          </View>

          <View style={styles.menuButtons}>
            <View style={styles.pillWrapper}>
              <Pressable
                onPress={() => setLastInput('SELECT')}
                style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
              />
              <Text style={styles.pillLabel}>SELECT</Text>
            </View>
            <View style={styles.pillWrapper}>
              <Pressable
                onPress={() => setLastInput('START')}
                style={({ pressed }) => [styles.pill, pressed && styles.pillPressed]}
              />
              <Text style={styles.pillLabel}>START</Text>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const DPAD_ARM = 54;
const DPAD_THICK = 54;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#1b1b1f',
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  console: {
    width: '100%',
    maxWidth: 420,
    flex: 1,
    maxHeight: 760,
    backgroundColor: '#c8c4b8',
    borderRadius: 18,
    borderBottomRightRadius: 80,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },

  // Écran
  screenBezel: {
    backgroundColor: '#5a5d6b',
    borderRadius: 12,
    borderBottomRightRadius: 36,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  bezelText: {
    color: '#b7bac8',
    fontSize: 9,
    letterSpacing: 1.5,
    fontWeight: '600',
  },
  screen: {
    width: '100%',
    aspectRatio: 256 / 224,
    backgroundColor: '#000',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#2b2d36',
  },
  gameImage: {
    width: '100%',
    height: '100%',
  },
  lastInput: {
    color: '#b7bac8',
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },

  // Contrôles
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 4,
  },

  // Croix directionnelle
  dpad: {
    width: DPAD_ARM * 3,
    height: DPAD_ARM * 3,
  },
  dpadArm: {
    position: 'absolute',
    width: DPAD_ARM,
    height: DPAD_THICK,
    backgroundColor: '#2a2a2e',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dpadUp: {
    top: 0,
    left: DPAD_ARM,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
  },
  dpadDown: {
    bottom: 0,
    left: DPAD_ARM,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  dpadLeft: {
    top: DPAD_ARM,
    left: 0,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  dpadRight: {
    top: DPAD_ARM,
    right: 0,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  dpadCenter: {
    position: 'absolute',
    top: DPAD_ARM,
    left: DPAD_ARM,
    width: DPAD_ARM,
    height: DPAD_THICK,
    backgroundColor: '#2a2a2e',
  },
  dpadPressed: {
    backgroundColor: '#44444a',
  },
  dpadArrow: {
    color: '#6b6b73',
    fontSize: 16,
  },

  // Boutons A / B
  actions: {
    width: 130,
    height: 100,
    transform: [{ rotate: '-20deg' }],
  },
  actionWrapper: {
    position: 'absolute',
    alignItems: 'center',
    gap: 4,
  },
  buttonB: {
    left: 0,
    top: 30,
  },
  buttonA: {
    right: 0,
    top: 0,
  },
  actionButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#a8123e',
    borderBottomWidth: 4,
    borderBottomColor: '#6e0b28',
  },
  actionPressed: {
    transform: [{ translateY: 2 }],
    borderBottomWidth: 2,
    backgroundColor: '#8f0f35',
  },
  actionLabel: {
    color: '#3b3d70',
    fontWeight: '800',
    fontSize: 14,
  },

  // Start / Select
  menuButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 28,
    transform: [{ rotate: '-20deg' }],
    marginTop: 4,
  },
  pillWrapper: {
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    width: 48,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#8b8c94',
    borderBottomWidth: 2,
    borderBottomColor: '#62636b',
  },
  pillPressed: {
    backgroundColor: '#74757c',
  },
  pillLabel: {
    color: '#3b3d70',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
});