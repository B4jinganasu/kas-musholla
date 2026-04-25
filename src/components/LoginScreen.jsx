import { useState, useCallback } from 'react';

const CORRECT_PIN = '1234';

export default function LoginScreen({ onLogin }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);

  const handleKeyPress = useCallback((key) => {
    setError('');
    setShake(false);

    if (key === 'backspace') {
      setPin((prev) => prev.slice(0, -1));
      return;
    }

    if (pin.length >= 4) return;

    const newPin = pin + key;
    setPin(newPin);

    // Check PIN when 4 digits entered
    if (newPin.length === 4) {
      if (newPin === CORRECT_PIN) {
        setTimeout(() => onLogin(), 300);
      } else {
        setShake(true);
        setError('PIN salah. Silakan coba lagi.');
        setTimeout(() => {
          setPin('');
          setShake(false);
        }, 600);
      }
    }
  }, [pin, onLogin]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'empty', '0', 'backspace'];

  return (
    <div className="login-screen">
      <div className="login-icon">
        <span className="material-symbols-outlined">lock</span>
      </div>

      <div className="login-title">Masukkan PIN</div>
      <div className="login-subtitle">Masukkan 4 digit PIN Anda</div>

      {/* PIN Dots */}
      <div className="pin-dots">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`pin-dot ${i < pin.length ? (shake ? 'error' : 'filled') : ''}`}
          />
        ))}
      </div>

      <div className="login-error-msg">{error}</div>

      {/* Keypad */}
      <div className="pin-keypad">
        {keys.map((key, i) => {
          if (key === 'empty') {
            return <div key={i} className="pin-key empty" />;
          }
          if (key === 'backspace') {
            return (
              <button
                key={i}
                className="pin-key backspace"
                onClick={() => handleKeyPress('backspace')}
                aria-label="Hapus"
              >
                <span className="material-symbols-outlined">backspace</span>
              </button>
            );
          }
          return (
            <button
              key={i}
              className="pin-key"
              onClick={() => handleKeyPress(key)}
            >
              {key}
            </button>
          );
        })}
      </div>

      <div style={{ marginTop: '16px', fontSize: '11px', color: 'rgba(255,255,255,0.3)' }}>
        PIN Default: 1234
      </div>
    </div>
  );
}
