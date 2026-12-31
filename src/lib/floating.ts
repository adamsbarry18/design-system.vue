import { onBeforeUnmount, ref, watch, type CSSProperties, type Ref } from 'vue';
import type { Placement } from './types';

export interface FloatingPosition {
  top: number;
  left: number;
  placement: Placement;
}

const VIEWPORT_PADDING = 8;

function oppositeSide(side: string): string {
  if (side === 'top') return 'bottom';
  if (side === 'bottom') return 'top';
  if (side === 'left') return 'right';
  return 'left';
}

function coordsForPlacement(
  refRect: DOMRect,
  floatRect: DOMRect,
  placement: Placement,
  offset: number
): { top: number; left: number } {
  const [side, align] = placement.split('-');
  let top: number;
  let left: number;

  if (side === 'top') {
    top = refRect.top - floatRect.height - offset;
    left = refRect.left + (refRect.width - floatRect.width) / 2;
  } else if (side === 'bottom') {
    top = refRect.bottom + offset;
    left = refRect.left + (refRect.width - floatRect.width) / 2;
  } else if (side === 'left') {
    left = refRect.left - floatRect.width - offset;
    top = refRect.top + (refRect.height - floatRect.height) / 2;
  } else {
    left = refRect.right + offset;
    top = refRect.top + (refRect.height - floatRect.height) / 2;
  }

  if (side === 'top' || side === 'bottom') {
    if (align === 'start') left = refRect.left;
    if (align === 'end') left = refRect.right - floatRect.width;
  } else {
    if (align === 'start') top = refRect.top;
    if (align === 'end') top = refRect.bottom - floatRect.height;
  }

  return { top, left };
}

export function computeFloatingPosition(
  refRect: DOMRect,
  floatRect: DOMRect,
  preferredPlacement: Placement = 'right',
  offset = 8
): FloatingPosition {
  if (typeof window === 'undefined') {
    return { top: 0, left: 0, placement: preferredPlacement };
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const [side, align] = preferredPlacement.split('-');

  let placement: Placement = preferredPlacement;
  let coords = coordsForPlacement(refRect, floatRect, placement, offset);

  const overflows =
    (side === 'top' && coords.top < VIEWPORT_PADDING) ||
    (side === 'bottom' && coords.top + floatRect.height > vh - VIEWPORT_PADDING) ||
    (side === 'left' && coords.left < VIEWPORT_PADDING) ||
    (side === 'right' && coords.left + floatRect.width > vw - VIEWPORT_PADDING);

  if (overflows) {
    const flipped = (align ? `${oppositeSide(side)}-${align}` : oppositeSide(side)) as Placement;
    const flippedCoords = coordsForPlacement(refRect, floatRect, flipped, offset);
    const flippedFits =
      flippedCoords.top >= VIEWPORT_PADDING &&
      flippedCoords.top + floatRect.height <= vh - VIEWPORT_PADDING &&
      flippedCoords.left >= VIEWPORT_PADDING &&
      flippedCoords.left + floatRect.width <= vw - VIEWPORT_PADDING;

    if (flippedFits) {
      placement = flipped;
      coords = flippedCoords;
    }
  }

  const maxLeft = Math.max(VIEWPORT_PADDING, vw - floatRect.width - VIEWPORT_PADDING);
  const maxTop = Math.max(VIEWPORT_PADDING, vh - floatRect.height - VIEWPORT_PADDING);

  return {
    top: Math.min(maxTop, Math.max(VIEWPORT_PADDING, coords.top)),
    left: Math.min(maxLeft, Math.max(VIEWPORT_PADDING, coords.left)),
    placement,
  };
}

export interface UseFloatingOptions {
  referenceRef: Ref<HTMLElement | null>;
  floatingRef: Ref<HTMLElement | null>;
  placement: Ref<Placement>;
  open: Ref<boolean>;
  offset?: number;
}

export function useFloating(options: UseFloatingOptions) {
  const { referenceRef, floatingRef, placement, open, offset = 8 } = options;
  const style = ref<CSSProperties>({
    position: 'fixed',
    top: '0px',
    left: '0px',
    visibility: 'hidden',
  });
  const actualPlacement = ref<Placement>(placement.value);

  let resizeObserver: ResizeObserver | null = null;

  const update = () => {
    const refEl = referenceRef.value;
    const floatEl = floatingRef.value;
    if (!refEl || !floatEl || !open.value) return;

    const pos = computeFloatingPosition(
      refEl.getBoundingClientRect(),
      floatEl.getBoundingClientRect(),
      placement.value,
      offset
    );

    actualPlacement.value = pos.placement;
    style.value = {
      position: 'fixed',
      top: `${Math.round(pos.top)}px`,
      left: `${Math.round(pos.left)}px`,
      visibility: 'visible',
    };
  };

  const detachListeners = () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
  };

  const attachListeners = () => {
    if (typeof window === 'undefined') return;
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(update);
      if (referenceRef.value) resizeObserver.observe(referenceRef.value);
      if (floatingRef.value) resizeObserver.observe(floatingRef.value);
    }
  };

  watch(
    [open, placement, referenceRef, floatingRef],
    ([isOpen]) => {
      detachListeners();
      if (isOpen) {
        update();
        attachListeners();
      } else {
        style.value = { ...style.value, visibility: 'hidden' };
      }
    },
    { flush: 'post' }
  );

  onBeforeUnmount(detachListeners);

  return {
    floatingStyle: style,
    actualPlacement,
    update,
  };
}
