import { useRef, useEffect } from 'react';

export const useTilt = (options = {}) => {
  const ref = useRef(null);
  const { max = 15, perspective = 1000, scale = 1.02, speed = 400, easing = "cubic-bezier(.03,.98,.52,.99)" } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMouseMove = (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left; // x position within the element
      const y = e.clientY - rect.top; // y position within the element
      
      const multiplier = 2; // how strong the effect is
      
      const xCalc = (x - rect.width / 2) / rect.width * max * multiplier;
      const yCalc = (y - rect.height / 2) / rect.height * max * multiplier * -1;
      
      el.style.transform = `perspective(${perspective}px) rotateX(${yCalc}deg) rotateY(${xCalc}deg) scale3d(${scale}, ${scale}, ${scale})`;
    };

    const handleMouseEnter = () => {
      el.style.transition = `transform ${speed}ms ${easing}`;
      // Remove transition after it's applied so mouse movement is instant
      setTimeout(() => {
        if (el) el.style.transition = '';
      }, speed);
    };

    const handleMouseLeave = () => {
      el.style.transition = `transform ${speed}ms ${easing}`;
      el.style.transform = `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
    };

    el.addEventListener('mousemove', handleMouseMove);
    el.addEventListener('mouseenter', handleMouseEnter);
    el.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseenter', handleMouseEnter);
      el.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [max, perspective, scale, speed, easing]);

  return ref;
};
