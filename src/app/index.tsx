import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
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

const STEP = 12;
const DOT_SIZE = 16;
const SCREEN_BORDER = 3;
const JUMP_HEIGHT = 50;

export default function ConsoleScreen() {
  const [lastInput, setLastInput] = useState('—');
  const [x, setX] = useState(0);
  const [screenWidth, setScreenWidth] = useState(0);

  const [jumpY] = useState(() => new Animated.Value(0));
  const [isJumping, setIsJumping] = useState(false);

  const handleJump = (label: string) => {
    setLastInput(label);
    if (isJumping) return;
    setIsJumping(true);
    Animated.sequence([
      Animated.timing(jumpY, { toValue: -JUMP_HEIGHT, duration: 200, useNativeDriver: true }),
      Animated.timing(jumpY, { toValue: 0, duration: 200, useNativeDriver: true }),
    ]).start(() => setIsJumping(false));
  };

  const handleDirection = (d: Direction) => {
    setLastInput(d);
    const max = Math.max(0, screenWidth / 2 - DOT_SIZE / 2 - SCREEN_BORDER);
    if (d === 'left') {
      setX((prev) => Math.max(prev - STEP, -max));
    } else if (d === 'right') {
      setX((prev) => Math.min(prev + STEP, max));
    }
  };

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.console}>
          <View style={styles.screenBezel}>
            {/* <Text style={styles.bezelText}>DOT MATRIX WITH STEREO SOUND</Text> */}
            <View
              style={styles.screen}
              onLayout={(e) => setScreenWidth(e.nativeEvent.layout.width)}>
              <Animated.View style={[styles.dot, { transform: [{ translateX: x }, { translateY: jumpY }] }]} />
            </View>
            <Text style={styles.lastInput}>Last input : {lastInput}</Text>
          </View>

          <View style={styles.controls}>
            <View style={styles.dpad}>
              <DPadButton direction="up" onPress={handleDirection} style={styles.dpadUp} />
              <DPadButton direction="left" onPress={handleDirection} style={styles.dpadLeft} />
              <View style={styles.dpadCenter} />
              <DPadButton direction="right" onPress={handleDirection} style={styles.dpadRight} />
              <DPadButton direction="down" onPress={handleDirection} style={styles.dpadDown} />
            </View>

            <View style={styles.actions}>
              <ActionButton label="B" onPress={setLastInput} style={styles.buttonB} />
              <ActionButton label="A" onPress={handleJump} style={styles.buttonA} />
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
    borderBottomRightRadius: 18,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 24,
    justifyContent: 'space-between',
  },

  // Écran
  screenBezel: {
    backgroundColor: '#5a5d6b',
    borderRadius: 12,
    borderBottomRightRadius: 12,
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
    backgroundColor: '#8b8c94',
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#2b2d36',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#e11d2e',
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
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  },
  actionPressed: {
    transform: [{ translateY: 2 }],
    backgroundColor: '#8f0f35',
  },
  actionLabel: {
    color: '#3b3d70',
    fontWeight: '800',
    fontSize: 14,
  },
});