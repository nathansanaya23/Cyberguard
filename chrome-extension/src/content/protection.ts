import type { DetectionResult, ProtectionMode } from '../shared/types';

export interface ProtectedElementState {
  element: HTMLElement;
  originalDisplay: string;
  isRevealed: boolean;
  result: DetectionResult;
  mode: ProtectionMode;
  overlayElement?: HTMLElement;
  badgeElement?: HTMLElement;
}

const protectedMap = new WeakMap<HTMLElement, ProtectedElementState>();

export function isElementProtected(element: HTMLElement): boolean {
  return protectedMap.has(element);
}

export function applyProtection(
  element: HTMLElement,
  result: DetectionResult,
  mode: ProtectionMode,
  onStateChange?: () => void
): void {
  if (protectedMap.has(element)) return;

  const originalDisplay = element.style.display || '';
  const state: ProtectedElementState = {
    element,
    originalDisplay,
    isRevealed: false,
    result,
    mode
  };

  protectedMap.set(element, state);

  if (mode === 'hide') {
    element.classList.add('cyberguard-hidden');
    // Insert small placeholder to reveal if needed
    const placeholder = document.createElement('div');
    placeholder.className = 'cyberguard-warning-banner';
    placeholder.innerHTML = `
      <div class="cyberguard-warning-content">
        <span class="cyberguard-warning-title">🛡️ CyberGuard AI: Content Hidden (${escapeHTML(result.categoryLabel)})</span>
        <span class="cyberguard-warning-desc">${escapeHTML(result.explanation || 'Content flagged by your safety settings.')}</span>
      </div>
      <button class="cyberguard-warning-action" type="button">Reveal</button>
    `;

    const btn = placeholder.querySelector('.cyberguard-warning-action');
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      e.preventDefault();
      revealContent(element, onStateChange);
    });

    state.badgeElement = placeholder;
    element.parentNode?.insertBefore(placeholder, element);
  } else if (mode === 'blur') {
    element.classList.add('cyberguard-blurred');
    wrapWithShieldBadge(element, result, () => revealContent(element, onStateChange));
  } else if (mode === 'warning') {
    // Warning mode: does not blur, but adds an inline warning tag above the content
    const warning = document.createElement('div');
    warning.className = 'cyberguard-warning-banner';
    warning.innerHTML = `
      <div class="cyberguard-warning-content">
        <span class="cyberguard-warning-title">⚠️ Warning: ${escapeHTML(result.categoryLabel)} (${result.overallScore}% Risk)</span>
        <span class="cyberguard-warning-desc">${escapeHTML(result.explanation)}</span>
      </div>
    `;
    state.badgeElement = warning;
    element.parentNode?.insertBefore(warning, element);
  }

  if (onStateChange) onStateChange();
}

export function revealContent(element: HTMLElement, onStateChange?: () => void): void {
  const state = protectedMap.get(element);
  if (!state) return;

  state.isRevealed = true;
  element.classList.remove('cyberguard-blurred');
  element.classList.remove('cyberguard-hidden');

  if (state.overlayElement && state.overlayElement.parentNode) {
    state.overlayElement.parentNode.removeChild(state.overlayElement);
  }

  if (state.badgeElement && state.badgeElement.parentNode) {
    if (state.mode === 'hide') {
      state.badgeElement.parentNode.removeChild(state.badgeElement);
    } else {
      // Switch button to re-protect
      const btn = state.badgeElement.querySelector('.cyberguard-warning-action');
      if (btn) {
        btn.textContent = 'Hide again';
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          restoreContent(element, onStateChange);
        }, { once: true });
      }
    }
  }

  if (onStateChange) onStateChange();
}

export function restoreContent(element: HTMLElement, onStateChange?: () => void): void {
  const state = protectedMap.get(element);
  if (!state) return;

  state.isRevealed = false;
  if (state.mode === 'blur') {
    element.classList.add('cyberguard-blurred');
    wrapWithShieldBadge(element, state.result, () => revealContent(element, onStateChange));
  } else if (state.mode === 'hide') {
    element.classList.add('cyberguard-hidden');
  }

  if (onStateChange) onStateChange();
}

function wrapWithShieldBadge(
  element: HTMLElement,
  result: DetectionResult,
  onReveal: () => void
): void {
  const container = document.createElement('div');
  container.className = 'cyberguard-wrapper';

  const parent = element.parentNode;
  if (!parent) return;

  // Insert wrapper before element, then put element inside
  parent.insertBefore(container, element);
  container.appendChild(element);

  const overlay = document.createElement('div');
  overlay.className = 'cyberguard-overlay-container';

  const riskClass = `cyberguard-risk-${result.severity.toLowerCase()}`;
  overlay.innerHTML = `
    <div class="cyberguard-shield-badge" title="${escapeHTML(result.explanation)}">
      <span>🛡️ Filtered: ${escapeHTML(result.categoryLabel)}</span>
      <span class="cyberguard-badge-risk ${riskClass}">${result.severity}</span>
      <span style="font-size: 11px; color: #A78BFA;">(Click to view)</span>
    </div>
  `;

  overlay.addEventListener('click', (e) => {
    e.stopPropagation();
    e.preventDefault();
    onReveal();
  });

  container.appendChild(overlay);

  const state = protectedMap.get(element);
  if (state) {
    state.overlayElement = overlay;
  }
}

function escapeHTML(str: string): string {
  return str.replace(/[&<>'"]/g, (tag) => {
    const chars: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    };
    return chars[tag] || tag;
  });
}
