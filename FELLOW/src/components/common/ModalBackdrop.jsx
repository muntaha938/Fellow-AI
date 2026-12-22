import React, { useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

// Portals escape the app layout's stacking contexts and keep every dialog
// positioned against the viewport, even when opened from inside another card.
const stack = [];
const focusable = 'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const visibleFocusable = (dialog) => Array.from(dialog.querySelectorAll(focusable))
  .filter(el => el.getClientRects().length && !el.closest('[inert]'));
const top = () => stack[stack.length - 1];

function refreshStack() {
  stack.forEach((entry, index) => {
    const active = index === stack.length - 1;
    entry.element.inert = !active;
    entry.element.style.zIndex = String(1200 + index);
    if (active) {
      entry.element.setAttribute('aria-modal', 'true');
      entry.element.removeAttribute('aria-hidden');
    } else {
      entry.element.removeAttribute('aria-modal');
      entry.element.setAttribute('aria-hidden', 'true');
    }
  });
  document.documentElement.classList.toggle('modal-open', stack.length > 0);
}

export function ModalBackdrop({ onClose, label, children }) {
  const elementRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useLayoutEffect(() => {
    const element = elementRef.current;
    const previous = document.activeElement;
    const entry = { element };
    stack.push(entry);
    refreshStack();

    const initiallyFocused = element.querySelector('[data-modal-autofocus]') || element;
    initiallyFocused.focus({ preventScroll: true });

    const onKeyDown = (event) => {
      if (top() !== entry) return;
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current?.();
      } else if (event.key === 'Tab') {
        const items = visibleFocusable(element);
        const first = items[0], last = items[items.length - 1];
        if (!first) {
          event.preventDefault();
          element.focus({ preventScroll: true });
        } else if (event.shiftKey && (document.activeElement === first || document.activeElement === element || !element.contains(document.activeElement))) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        } else if (!event.shiftKey && (document.activeElement === last || document.activeElement === element || !element.contains(document.activeElement))) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
      }
    };
    const onFocusIn = (event) => {
      if (top() === entry && !element.contains(event.target)) {
        (visibleFocusable(element)[0] || element).focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      const wasTop = top() === entry;
      stack.splice(stack.indexOf(entry), 1);
      refreshStack();
      if (wasTop) {
        const next = top()?.element;
        if (previous?.isConnected && (!next || next.contains(previous))) previous.focus({ preventScroll: true });
        else if (next) next.focus({ preventScroll: true });
      }
    };
  }, []);

  return createPortal(
    <div
      ref={elementRef}
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      onClick={event => {
        event.stopPropagation();
        if (event.target === event.currentTarget) closeRef.current?.();
      }}
    >
      {children}
    </div>,
    document.body
  );
}
