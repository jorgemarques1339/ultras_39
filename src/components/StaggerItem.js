import React, { createContext, useContext, useEffect, useRef, useState, memo } from 'react';
import { Animated } from 'react-native';
import { MOTION, enterConfig } from '../theme/motion';

const StaggerContext = createContext(0);

/**
 * Provider para cada separador keep-alive:
 * Incrementa a chave sempre que o ecrã volta a ficar ativo,
 * fazendo todos os StaggerItem lá dentro repetirem a animação.
 */
export function StaggerProvider({ isActive = true, children }) {
  const [replayKey, setReplayKey] = useState(0);
  const wasActiveRef = useRef(isActive);

  useEffect(() => {
    if (isActive && !wasActiveRef.current) {
      setReplayKey((k) => k + 1);
    }
    wasActiveRef.current = isActive;
  }, [isActive]);

  return (
    <StaggerContext.Provider value={replayKey}>
      {children}
    </StaggerContext.Provider>
  );
}

/**
 * Efeito Stagger reutilizável otimizado para smartphones:
 * Usa `delay` nativo no próprio Animated.timing (sem setTimeout na thread JS),
 * mantendo 60fps/120fps fluidos ao alternar entre abas e modais.
 */
function StaggerItem({
  index = 0,
  step = 55,
  offsetY = 14,
  duration = MOTION.enter,
  style,
  children,
}) {
  const replayKey = useContext(StaggerContext);
  const safeIndex = Math.min(Math.max(0, index), 8);
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.stopAnimation();
    anim.setValue(0);

    const animation = Animated.timing(anim, {
      ...enterConfig(1, duration),
      delay: safeIndex * step,
    });
    animation.start();

    return () => {
      animation.stop();
    };
  }, [anim, safeIndex, step, duration, replayKey]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [offsetY, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      renderToHardwareTextureAndroid
      style={[
        style,
        {
          opacity: anim,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

export default memo(StaggerItem);
