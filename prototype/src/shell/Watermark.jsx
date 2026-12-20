import { useEffect } from 'react';

const CREDIT_TEXT = 'Srikar Bommakanti  |  Suhas Pritesh T';
const HOST_ATTR = 'data-project-credit';

/**
 * Persistent bottom-left attribution watermark rendered inside a closed Shadow DOM
 * with a MutationObserver guard so accidental or casual DOM edits restore it automatically.
 */
export default function Watermark({ launching }) {
  useEffect(() => {
    let host = null;
    let observer = null;
    let timer = null;
    let disposed = false;

    const applyHostStyle = (el) => {
      const mobile = window.innerWidth <= 960;
      const styles = {
        position: 'fixed',
        left: mobile ? '14px' : '28px',
        bottom: mobile ? '10px' : '24px',
        'z-index': '45',
        display: 'block',
        visibility: launching ? 'hidden' : 'visible',
        opacity: launching ? '0' : '1',
        'pointer-events': 'none',
        'user-select': 'none',
        '-webkit-user-select': 'none',
        transform: 'none',
        clip: 'auto',
        'clip-path': 'none',
        filter: 'none',
        margin: '0',
        padding: '0',
        width: 'auto',
        height: 'auto',
      };
      Object.entries(styles).forEach(([k, v]) => {
        if (el.style.getPropertyValue(k) !== v || el.style.getPropertyPriority(k) !== 'important') {
          el.style.setProperty(k, v, 'important');
        }
      });
    };

    let mutating = false;

    const mountHost = () => {
      if (disposed) return;
      mutating = true;
      document.querySelectorAll(`[${HOST_ATTR}]`).forEach((n) => n.remove());

      host = document.createElement('div');
      host.setAttribute(HOST_ATTR, 'true');
      applyHostStyle(host);

      const shadow = host.attachShadow({ mode: 'closed' });
      const style = document.createElement('style');
      style.textContent = `
        .wm {
          font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          font-size: 12.5px;
          font-weight: 700;
          line-height: 1.2;
          letter-spacing: 0.03em;
          color: rgba(255, 255, 255, 0.9);
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.55);
          white-space: nowrap;
          user-select: none;
          -webkit-user-select: none;
          pointer-events: none;
        }
        .wm-sep {
          color: #fdba74;
          opacity: 0.85;
          margin: 0 2px;
        }
        @media (max-width: 960px) {
          .wm {
            font-size: 10px;
            color: rgba(255, 255, 255, 0.72);
          }
        }
      `;
      const label = document.createElement('div');
      label.className = 'wm';
      label.setAttribute('aria-label', CREDIT_TEXT);

      const left = document.createElement('span');
      left.textContent = 'Srikar Bommakanti';
      const sep = document.createElement('span');
      sep.className = 'wm-sep';
      sep.textContent = ' | ';
      const right = document.createElement('span');
      right.textContent = 'Suhas Pritesh T';

      label.append(left, sep, right);
      shadow.append(style, label);
      document.body.appendChild(host);
      observer?.observe(host, {
        attributes: true,
        attributeFilter: ['style', 'class', 'hidden'],
      });
      mutating = false;
    };

    const ensureAlive = () => {
      if (disposed || mutating) return;
      if (!host || !document.body.contains(host)) {
        mountHost();
      } else {
        mutating = true;
        applyHostStyle(host);
        mutating = false;
      }
    };

    observer = new MutationObserver(() => ensureAlive());
    mountHost();

    observer.observe(document.body, {
      childList: true,
      attributes: true,
      subtree: false,
      attributeFilter: ['style', 'class', 'hidden'],
    });

    timer = window.setInterval(ensureAlive, 1200);
    window.addEventListener('resize', ensureAlive);

    return () => {
      disposed = true;
      window.clearInterval(timer);
      window.removeEventListener('resize', ensureAlive);
      observer?.disconnect();
      host?.remove();
    };
  }, [launching]);

  return null;
}
