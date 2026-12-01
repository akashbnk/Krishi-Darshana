import { useEffect } from 'react';

export default function useTilt(ref, options = { max: 12, glare: false }) {
  useEffect(() => {
    const el = ref?.current;
    if (!el) return;

    let rect = null;

    const onEnter = () => {
      rect = el.getBoundingClientRect();
      el.style.willChange = 'transform';
      el.style.transition = 'transform 120ms ease-out';
      if (options.glare) el.style.setProperty('--glare', '1');
    };

    const onMove = (e) => {
      if (!rect) rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width - 0.5;
      const py = y / rect.height - 0.5;
      const rx = (-py * options.max).toFixed(2);
      const ry = (px * options.max).toFixed(2);
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateZ(2px)`;
    };

    const onLeave = () => {
      el.style.transform = '';
      el.style.willChange = '';
      rect = null;
    };

    el.addEventListener('mouseenter', onEnter);
    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);

    return () => {
      el.removeEventListener('mouseenter', onEnter);
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
    };
  }, [ref, options.max, options.glare]);
}


