import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Direction = 'up' | 'down' | 'left' | 'right';

function DPadButton({
  direction,
  onPressIn,
  onPressOut,
  style,
}: {
  direction: Direction;
  onPressIn: (d: Direction) => void;
  onPressOut: (d: Direction) => void;
  style: object;
}) {
  const [pressed, setPressed] = useState(false);
  const arrows: Record<Direction, string> = { up: '▲', down: '▼', left: '◀', right: '▶' };
  const release = () => {
    setPressed(false);
    onPressOut(direction);
  };
  return (
    <View
      onTouchStart={() => {
        setPressed(true);
        onPressIn(direction);
      }}
      onTouchEnd={release}
      onTouchCancel={release}
      style={[styles.dpadArm, style, pressed && styles.dpadPressed]}>
      <Text style={styles.dpadArrow}>{arrows[direction]}</Text>
    </View>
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
  const [pressed, setPressed] = useState(false);
  return (
    <View style={[styles.actionWrapper, style]}>
      <View
        onTouchStart={() => {
          setPressed(true);
          onPress(label);
        }}
        onTouchEnd={() => setPressed(false)}
        onTouchCancel={() => setPressed(false)}
        style={[styles.actionButton, pressed && styles.actionPressed]}
      />
      <Text style={styles.actionLabel}>{label}</Text>
    </View>
  );
}

const LEVEL = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '............###.',
  '.......#..#.....',
  '.......######...',
  '............#...',
  '...##...........',
  '................',
  '################',
];
const COLS = LEVEL[0].length;

const SIZE = 0.8;
const SPEED = 5;
const GRAVITY = 30;
const JUMP_SPEED = 12;
const SCREEN_BORDER = 3;

type Player = { x: number; y: number; vy: number; onGround: boolean };

const START: Player = { x: 1, y: 13 - SIZE, vy: 0, onGround: true };

function hits(x: number, y: number) {
  for (let row = Math.floor(y); row <= Math.floor(y + SIZE - 0.001); row++) {
    for (let col = Math.floor(x); col <= Math.floor(x + SIZE - 0.001); col++) {
      if (LEVEL[row]?.[col] === '#') return true;
    }
  }
  return false;
}

function step(p: Player, dir: number, dt: number): Player {
  let x = Math.min(Math.max(p.x + dir * SPEED * dt, 0), COLS - SIZE);
  if (hits(x, p.y)) {
    x = dir > 0 ? Math.floor(x + SIZE) - SIZE : Math.floor(x) + 1;
  }

  let vy = p.vy + GRAVITY * dt;
  let y = p.y + vy * dt;
  let onGround = false;
  if (hits(x, y)) {
    if (vy > 0) {
      y = Math.floor(y + SIZE) - SIZE;
      onGround = true;
    } else {
      y = Math.floor(y) + 1;
    }
    vy = 0;
  }
  return { x, y, vy, onGround };
}

export default function ConsoleScreen() {
  const [lastInput, setLastInput] = useState('—');
  const [screenWidth, setScreenWidth] = useState(0);
  const [player, setPlayer] = useState(START);
  const playerRef = useRef(START);
  const dirRef = useRef(0);

  useEffect(() => {
    let frame: number;
    let last: number | null = null;
    const loop = (time: number) => {
      const dt = last === null ? 0 : Math.min((time - last) / 1000, 1 / 30);
      last = time;
      if (dt > 0) {
        playerRef.current = step(playerRef.current, dirRef.current, dt);
        setPlayer(playerRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const handlePressIn = (d: Direction) => {
    setLastInput(d);
    if (d === 'left') dirRef.current = -1;
    if (d === 'right') dirRef.current = 1;
  };

  const handlePressOut = (d: Direction) => {
    if (d === 'left' && dirRef.current === -1) dirRef.current = 0;
    if (d === 'right' && dirRef.current === 1) dirRef.current = 0;
  };

  const handleJump = (label: string) => {
    setLastInput(label);
    const p = playerRef.current;
    if (p.onGround) {
      playerRef.current = { ...p, vy: -JUMP_SPEED, onGround: false };
    }
  };

  const tile = Math.max(0, screenWidth - SCREEN_BORDER * 2) / COLS;

  return (
    <View style={styles.root}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.console}>
          <View style={styles.screenBezel}>
            {/* <Text style={styles.bezelText}>DOT MATRIX WITH STEREO SOUND</Text> */}
            <View
              style={styles.screen}
              onLayout={(e) => setScreenWidth(e.nativeEvent.layout.width)}>
              {LEVEL.flatMap((line, row) =>
                [...line].map((cell, col) =>
                  cell === '#' ? (
                    <View
                      key={`${row}-${col}`}
                      style={[
                        styles.block,
                        { left: col * tile, top: row * tile, width: tile, height: tile },
                      ]}
                    />
                  ) : null,
                ),
              )}
              <View
                style={[
                  styles.dot,
                  {
                    left: player.x * tile,
                    top: player.y * tile,
                    width: SIZE * tile,
                    height: SIZE * tile,
                    borderRadius: (SIZE * tile) / 2,
                  },
                ]}
              />
            </View>
            <Text style={styles.lastInput}>Last input : {lastInput}</Text>
          </View>

          <View style={styles.controls}>
            <View style={styles.dpad}>
              <DPadButton direction="up" onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.dpadUp} />
              <DPadButton direction="left" onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.dpadLeft} />
              <View style={styles.dpadCenter} />
              <DPadButton direction="right" onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.dpadRight} />
              <DPadButton direction="down" onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.dpadDown} />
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
  },
  block: {
    position: 'absolute',
    backgroundColor: '#5a3b28',
    borderWidth: 1,
    borderColor: '#2b2d36',
  },
  dot: {
    position: 'absolute',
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