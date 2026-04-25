import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [progress, setProgress] = useState(0);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Start loading bar animation
    const timer1 = setTimeout(() => setProgress(100), 200);

    // Begin fade out
    const timer2 = setTimeout(() => setFadeOut(true), 2200);

    // Notify parent to switch screen
    const timer3 = setTimeout(() => onFinish(), 2800);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onFinish]);

  return (
    <div className={`splash-screen ${fadeOut ? 'fade-out' : ''}`}>
      <div className="splash-logo">
        <span className="material-symbols-outlined">mosque</span>
      </div>
      <div className="splash-title">Kas Musholla</div>
      <div className="splash-subtitle">by Abang AL</div>
      <div className="splash-loader">
        <div
          className="splash-loader-bar"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
