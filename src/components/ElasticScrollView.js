import React, { useRef, useEffect, forwardRef, useImperativeHandle, memo } from 'react';
import { ScrollView, Animated, Platform } from 'react-native';
import { MOTION, enterConfig } from '../theme/motion';

function applyResistance(rawDelta) {
  const abs = Math.abs(rawDelta);
  if (abs === 0) return 0;
  const maxPull = 54;
  const damped = Math.pow(abs, 0.76) * 1.9;
  return Math.sign(rawDelta) * Math.min(maxPull, damped);
}

/**
 * ScrollView com efeito elástico (rubber-band) real em todas as plataformas:
 * - iOS / Android: usa `bounces` e `overScrollMode="always"` nativos.
 * - Web: aplica resistência elástica real ao chegar ao topo ou ao fim da página
 *   (tanto por toque como por trackpad/roda do rato) e regressa suave (240ms).
 */
const ElasticScrollView = forwardRef(function ElasticScrollView(
  { contentContainerStyle, children, style, ...rest },
  forwardedRef
) {
  const innerRef = useRef(null);
  const elasticY = useRef(new Animated.Value(0)).current;
  const touchStartYRef = useRef(null);
  const wheelAccumRef = useRef(0);
  const wheelTimerRef = useRef(null);

  useImperativeHandle(forwardedRef, () => innerRef.current);

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;

    const getDomNode = () => {
      const inst = innerRef.current;
      if (!inst) return null;
      if (typeof inst.getScrollableNode === 'function') {
        return inst.getScrollableNode();
      }
      return inst;
    };

    const node = getDomNode();
    if (!node || typeof node.addEventListener !== 'function') return undefined;

    const snapBack = () => {
      wheelAccumRef.current = 0;
      Animated.timing(elasticY, enterConfig(0, MOTION.move)).start();
    };

    const handleTouchStart = (e) => {
      if (e.touches && e.touches.length > 0) {
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e) => {
      if (touchStartYRef.current === null || !e.touches || e.touches.length === 0) return;
      const deltaY = e.touches[0].clientY - touchStartYRef.current;
      const atTop = node.scrollTop <= 1;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;

      if (atTop && deltaY > 0) {
        elasticY.setValue(applyResistance(deltaY));
      } else if (atBottom && deltaY < 0) {
        elasticY.setValue(applyResistance(deltaY));
      } else {
        elasticY.setValue(0);
        touchStartYRef.current = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = () => {
      touchStartYRef.current = null;
      snapBack();
    };

    const handleWheel = (e) => {
      const atTop = node.scrollTop <= 1;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
      const dy = e.deltaY || 0;

      if ((atTop && dy < 0) || (atBottom && dy > 0)) {
        wheelAccumRef.current += -dy * 0.45;
        elasticY.setValue(applyResistance(wheelAccumRef.current));
        if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
        wheelTimerRef.current = setTimeout(snapBack, 110);
      } else if (wheelAccumRef.current !== 0) {
        snapBack();
      }
    };

    node.addEventListener('touchstart', handleTouchStart, { passive: true });
    node.addEventListener('touchmove', handleTouchMove, { passive: true });
    node.addEventListener('touchend', handleTouchEnd, { passive: true });
    node.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    node.addEventListener('wheel', handleWheel, { passive: true });

    return () => {
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      node.removeEventListener('touchstart', handleTouchStart);
      node.removeEventListener('touchmove', handleTouchMove);
      node.removeEventListener('touchend', handleTouchEnd);
      node.removeEventListener('touchcancel', handleTouchEnd);
      node.removeEventListener('wheel', handleWheel);
    };
  }, [elasticY]);

  if (Platform.OS !== 'web') {
    return (
      <ScrollView
        ref={innerRef}
        style={style}
        contentContainerStyle={contentContainerStyle}
        bounces
        overScrollMode="always"
        {...rest}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      ref={innerRef}
      style={style}
      contentContainerStyle={contentContainerStyle}
      bounces
      overScrollMode="always"
      {...rest}
    >
      <Animated.View style={{ flexGrow: 1, transform: [{ translateY: elasticY }] }}>
        {children}
      </Animated.View>
    </ScrollView>
  );
});

export default memo(ElasticScrollView);
