'use client';

import { gsap, LUXURY_EASE } from '@/lib/motion/gsap';
import { prefersReducedMotion } from '@/lib/motion/useReducedMotion';

/**
 * Animates a lightweight image thumbnail flying from the product card/gallery
 * to the visible Bag icon ([data-cart-target="true"]) using GPU transform + opacity only.
 */
export function launchFlyToCart(
  sourceEl: HTMLElement | null,
  imageUrl: string,
  onArrive?: () => void
): void {
  if (typeof window === 'undefined' || !sourceEl || prefersReducedMotion()) {
    onArrive?.();
    return;
  }

  // Locate visible Bag button (Navbar on desktop or MobileBottomNav on mobile)
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-cart-target="true"]'));
  const targetEl =
    targets.find((el) => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }) || null;

  if (!targetEl) {
    onArrive?.();
    return;
  }

  const startRect = sourceEl.getBoundingClientRect();
  const endRect = targetEl.getBoundingClientRect();

  const startSize = Math.min(Math.max(startRect.width * 0.45, 56), 96);
  const startX = startRect.left + startRect.width / 2 - startSize / 2;
  const startY = startRect.top + startRect.height / 2 - startSize / 2;

  const endX = endRect.left + endRect.width / 2 - startSize / 2;
  const endY = endRect.top + endRect.height / 2 - startSize / 2;

  const flyer = document.createElement('div');
  flyer.setAttribute('aria-hidden', 'true');
  flyer.style.position = 'fixed';
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  flyer.style.width = `${startSize}px`;
  flyer.style.height = `${startSize}px`;
  flyer.style.zIndex = '100';
  flyer.style.pointerEvents = 'none';
  flyer.style.borderRadius = '9999px';
  flyer.style.overflow = 'hidden';
  flyer.style.border = '1.5px solid #c9a45c';
  flyer.style.boxShadow = '0 10px 30px rgba(201,164,92,0.4)';
  flyer.style.backgroundColor = '#0a0a0a';
  flyer.style.willChange = 'transform, opacity';

  const img = document.createElement('img');
  img.src = imageUrl;
  img.alt = '';
  img.style.width = '100%';
  img.style.height = '100%';
  img.style.objectFit = 'cover';
  flyer.appendChild(img);

  document.body.appendChild(flyer);

  /**
   * Fly-To-Cart GPU Transform Timeline
   * - Duration: 0.62s smooth deceleration toward Bag icon
   * - Ease: power3.out (never bouncy)
   */
  gsap.fromTo(
    flyer,
    { x: 0, y: 0, scale: 1, opacity: 0.95 },
    {
      x: endX - startX,
      y: endY - startY,
      scale: 0.25,
      opacity: 0.15,
      duration: 0.62,
      ease: LUXURY_EASE.smooth,
      onComplete: () => {
        flyer.remove();
        onArrive?.();
      },
    }
  );
}
