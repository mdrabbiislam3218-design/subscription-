import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';

gsap.registerPlugin(Draggable);

interface LampLoginPageProps {
  onGoogleLogin: () => Promise<void> | void;
  onEmailSignIn: (email: string, password: string) => Promise<boolean>;
  onEmailSignUp: (email: string, password: string) => Promise<boolean>;
  onPasswordReset: (email: string) => Promise<boolean>;
  authError: string | null;
  onClearAuthError?: () => void;
}

type LampColor = 'amber' | 'cyan' | 'rose' | 'mint' | 'moonlight';

const PARTICLE_THEMES: Record<LampColor, { fill: string; glow: string }> = {
  amber: { fill: '255, 205, 120', glow: '255, 185, 80' },
  cyan: { fill: '140, 245, 255', glow: '0, 240, 255' },
  rose: { fill: '255, 160, 200', glow: '255, 51, 133' },
  mint: { fill: '160, 255, 200', glow: '0, 230, 118' },
  moonlight: { fill: '220, 235, 255', glow: '200, 220, 255' }
};

const COLOR_OPTIONS: { id: LampColor; label: string; title: string; dotClass: string }[] = [
  { id: 'amber', label: 'Amber Light', title: 'Amber (Warm)', dotClass: 'dot-amber' },
  { id: 'cyan', label: 'Cyan Light', title: 'Cyan (Cyber)', dotClass: 'dot-cyan' },
  { id: 'rose', label: 'Rose Light', title: 'Rose (Sunset)', dotClass: 'dot-rose' },
  { id: 'mint', label: 'Mint Light', title: 'Mint (Emerald)', dotClass: 'dot-mint' },
  { id: 'moonlight', label: 'Moonlight', title: 'Moonlight (Cool White)', dotClass: 'dot-moonlight' }
];

const ANCHOR_X = 245;
const ANCHOR_Y = 212;
const REST_X = 245;
const REST_Y = 300;
const MAX_STRETCH = 120;
const TRIGGER_PULL = 32;

export const LampLoginPage: React.FC<LampLoginPageProps> = ({
  onGoogleLogin,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  authError,
  onClearAuthError
}) => {
  const [isOn, setIsOn] = useState(true);
  const [currentColor, setCurrentColor] = useState<LampColor>('amber');
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState<'signin' | 'register'>('signin');
  const [showPassword, setShowPassword] = useState(false);
  const [userInput, setUserInput] = useState('');
  const [passInput, setPassInput] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const [highlightGoogle, setHighlightGoogle] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const cordBeadRef = useRef<SVGGElement>(null);
  const cordHitRef = useRef<SVGCircleElement>(null);
  const elasticCordRef = useRef<SVGPathElement>(null);
  const shadeAssemblyRef = useRef<SVGGElement>(null);
  const bulbGlowRef = useRef<SVGCircleElement>(null);
  const bulbFilamentRef = useRef<SVGPathElement>(null);
  const loginCardRef = useRef<HTMLDivElement>(null);
  const formStageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const isOnRef = useRef(isOn);
  const isSoundEnabledRef = useRef(isSoundEnabled);
  const currentColorRef = useRef<LampColor>(currentColor);
  const isSimulatingPullRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const simulatedPullFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isOnRef.current = isOn;
  }, [isOn]);

  useEffect(() => {
    isSoundEnabledRef.current = isSoundEnabled;
  }, [isSoundEnabled]);

  useEffect(() => {
    currentColorRef.current = currentColor;
  }, [currentColor]);

  const initAudio = () => {
    if (typeof window === 'undefined') return;
    if (!audioCtxRef.current) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        audioCtxRef.current = new Ctx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  };

  const playColorSwitchSound = () => {
    if (!isSoundEnabledRef.current) return;
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(1320, now + 0.05);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.07);
    } catch {
      // Ignore Web Audio restrictions
    }
  };

  // Interactive Lamp GSAP + Elastic String + Web Audio + 3D Tilt
  useEffect(() => {
    const cordBead = cordBeadRef.current;
    const cordHit = cordHitRef.current;
    const elasticCord = elasticCordRef.current;
    const shadeAssembly = shadeAssemblyRef.current;
    const bulbGlow = bulbGlowRef.current;
    const filament = bulbFilamentRef.current;
    const loginCard = loginCardRef.current;
    const formStage = formStageRef.current;

    if (!cordBead || !cordHit || !elasticCord || !shadeAssembly || !loginCard || !formStage) {
      return;
    }

    gsap.set(cordBead, { x: REST_X, y: REST_Y });

    let twangAmp = 0;
    let twangStartTime = 0;

    const renderElasticString = (curX: number, curY: number) => {
      let twangOffset = 0;
      if (twangAmp > 0.05) {
        const elapsed = performance.now() - twangStartTime;
        twangOffset = Math.sin(elapsed * 0.05) * twangAmp;
      }

      const midX = (ANCHOR_X + curX) / 2 + twangOffset;
      const midY = (ANCHOR_Y + curY) / 2;

      const stretchRatio = Math.max(1, (curY - ANCHOR_Y) / (REST_Y - ANCHOR_Y));
      const strokeWidth = Math.max(1.6, 2.6 / Math.sqrt(stretchRatio));

      elasticCord.setAttribute('d', `M ${ANCHOR_X} ${ANCHOR_Y} Q ${midX} ${midY} ${curX} ${curY}`);
      elasticCord.setAttribute('stroke-width', strokeWidth.toFixed(2));
    };

    const playElasticPluckSound = (pullDist: number, turningOn: boolean) => {
      if (!isSoundEnabledRef.current) return;
      try {
        initAudio();
        const audioCtx = audioCtxRef.current;
        if (!audioCtx) return;

        const now = audioCtx.currentTime;

        const osc = audioCtx.createOscillator();
        const oscGain = audioCtx.createGain();
        osc.type = 'triangle';

        const startFreq = 480 + Math.min(260, pullDist * 3);
        osc.frequency.setValueAtTime(startFreq, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.12);

        oscGain.gain.setValueAtTime(0.4, now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

        osc.connect(oscGain);
        oscGain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.15);

        if (pullDist >= TRIGGER_PULL) {
          const snap = audioCtx.createOscillator();
          const snapGain = audioCtx.createGain();
          snap.type = 'sine';
          snap.frequency.setValueAtTime(turningOn ? 1800 : 1500, now + 0.02);
          snap.frequency.exponentialRampToValueAtTime(320, now + 0.06);

          snapGain.gain.setValueAtTime(0.35, now + 0.02);
          snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

          snap.connect(snapGain);
          snapGain.connect(audioCtx.destination);
          snap.start(now + 0.02);
          snap.stop(now + 0.07);

          if (turningOn) {
            const hum = audioCtx.createOscillator();
            const humGain = audioCtx.createGain();
            hum.type = 'sine';
            hum.frequency.setValueAtTime(120, now + 0.05);
            humGain.gain.setValueAtTime(0.001, now);
            humGain.gain.linearRampToValueAtTime(0.06, now + 0.08);
            humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

            hum.connect(humGain);
            humGain.connect(audioCtx.destination);
            hum.start(now + 0.05);
            hum.stop(now + 0.38);
          }
        }
      } catch {
        // Ignore Web Audio errors
      }
    };

    const applyLampState = (targetState: boolean) => {
      isOnRef.current = targetState;
      setIsOn(targetState);

      gsap.killTweensOf([
        bulbGlow,
        filament,
        '.svg-light-beam',
        '.ambient-glow',
        '.shade-reflector-on',
        loginCard,
        '#lampLoginCard *'
      ]);

      gsap.set(['.svg-light-beam', '.ambient-glow', '.shade-reflector-on'], {
        clearProps: 'opacity,visibility'
      });

      if (targetState) {
        if (filament && bulbGlow) {
          gsap
            .timeline()
            .to(filament, { stroke: '#fff', duration: 0.05 })
            .to(bulbGlow, { opacity: 0.95, duration: 0.1, ease: 'power2.out' });
        }

        gsap.fromTo(
          loginCard,
          { y: 24, scale: 0.96, opacity: 0 },
          { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power2.out' }
        );

        gsap.fromTo(
          '#lampLoginCard .card-header, #lampLoginCard .auth-tabs, #lampLoginCard .form-group, #lampLoginCard .options-row, #lampLoginCard .submit-btn, #lampLoginCard .auth-divider, #lampLoginCard .social-row',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.04, ease: 'power2.out', delay: 0.08 }
        );
      } else {
        if (bulbGlow) gsap.set(bulbGlow, { opacity: 0, clearProps: 'opacity' });
        if (filament) gsap.set(filament, { stroke: '#555', filter: 'none', clearProps: 'all' });

        gsap.to(loginCard, {
          y: 16,
          opacity: 0,
          scale: 0.96,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: () => {
            gsap.set(loginCard, { clearProps: 'all' });
          }
        });

        gsap.set(loginCard, { rotateX: 0, rotateY: 0 });
      }
    };

    const handleElasticRelease = (curX: number, curY: number) => {
      const pullDist = curY - REST_Y;
      const isTriggered = pullDist >= TRIGGER_PULL;
      const nextState = isTriggered ? !isOnRef.current : isOnRef.current;

      if (isTriggered) {
        applyLampState(nextState);
      }

      playElasticPluckSound(pullDist, nextState);

      gsap.to(cordBead, {
        x: REST_X,
        y: REST_Y,
        duration: 1.15,
        ease: 'elastic.out(2.2, 0.16)',
        onUpdate: () => {
          const bx = Number(gsap.getProperty(cordBead, 'x'));
          const by = Number(gsap.getProperty(cordBead, 'y'));
          renderElasticString(bx, by);
        }
      });

      twangAmp = (curX - REST_X) * 0.4 + pullDist * 0.3;
      twangStartTime = performance.now();
      const twangProxy = { val: twangAmp };
      gsap.to(twangProxy, {
        val: 0,
        duration: 0.9,
        ease: 'power2.out',
        onUpdate: () => {
          twangAmp = twangProxy.val;
        }
      });

      gsap.to(shadeAssembly, {
        rotation: 0,
        duration: 0.7,
        ease: 'back.out(2.2)',
        transformOrigin: '215px 175px'
      });
    };

    const performSimulatedPull = () => {
      if (isSimulatingPullRef.current) return;
      isSimulatingPullRef.current = true;
      initAudio();

      gsap.to(cordBead, {
        y: REST_Y + 50,
        duration: 0.22,
        ease: 'power2.in',
        onUpdate: () => {
          const by = Number(gsap.getProperty(cordBead, 'y'));
          renderElasticString(REST_X, by);
        },
        onComplete: () => {
          handleElasticRelease(REST_X, REST_Y + 50);
          window.setTimeout(() => {
            isSimulatingPullRef.current = false;
          }, 500);
        }
      });

      gsap.to(shadeAssembly, {
        rotation: 1.8,
        duration: 0.22,
        ease: 'power2.in',
        transformOrigin: '230px 188px'
      });
    };

    simulatedPullFnRef.current = performSimulatedPull;

    const draggableInstances = Draggable.create(cordBead, {
      type: 'x,y',
      bounds: {
        minY: REST_Y,
        maxY: REST_Y + MAX_STRETCH,
        minX: REST_X - 45,
        maxX: REST_X + 45
      },
      cursor: 'grab',
      activeCursor: 'grabbing',
      onPress() {
        initAudio();
        twangAmp = 0;
      },
      onDrag() {
        renderElasticString(this.x, this.y);
        const pullDist = this.y - REST_Y;
        const shadeTilt = (pullDist / MAX_STRETCH) * 1.8;
        gsap.set(shadeAssembly, {
          rotation: shadeTilt,
          transformOrigin: '215px 175px'
        });
      },
      onRelease() {
        handleElasticRelease(this.x, this.y);
      }
    });

    const onCordClick = () => {
      performSimulatedPull();
    };
    cordHit.addEventListener('click', onCordClick);

    const onStageMouseMove = (e: MouseEvent) => {
      if (!isOnRef.current) return;
      const rect = formStage.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      gsap.to(loginCard, {
        rotateX: -(y / rect.height) * 9,
        rotateY: (x / rect.width) * 9,
        duration: 0.5,
        ease: 'power1.out',
        transformPerspective: 900
      });
    };

    const onStageMouseLeave = () => {
      gsap.to(loginCard, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.7,
        ease: 'power2.out'
      });
    };

    formStage.addEventListener('mousemove', onStageMouseMove);
    formStage.addEventListener('mouseleave', onStageMouseLeave);

    renderElasticString(REST_X, REST_Y);

    return () => {
      cordHit.removeEventListener('click', onCordClick);
      formStage.removeEventListener('mousemove', onStageMouseMove);
      formStage.removeEventListener('mouseleave', onStageMouseLeave);
      draggableInstances.forEach((d) => d.kill());
      gsap.killTweensOf('*');
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  // Canvas Dust Particles
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const resizeCanvas = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2 + 0.6,
      vx: (Math.random() - 0.4) * 0.35,
      vy: -Math.random() * 0.4 - 0.15,
      alpha: Math.random() * 0.6 + 0.2,
      pulseSpeed: Math.random() * 0.03 + 0.01,
      pulse: Math.random() * Math.PI
    }));

    let rafId = 0;
    const renderParticles = () => {
      ctx.clearRect(0, 0, width, height);
      const theme = PARTICLE_THEMES[currentColorRef.current] || PARTICLE_THEMES.amber;
      const lit = isOnRef.current;
      const factor = lit ? 1 : 0.08;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += p.pulseSpeed;
        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        const currentAlpha = (Math.sin(p.pulse) * 0.3 + 0.7) * p.alpha;
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${theme.fill}, ${currentAlpha * factor})`;
        if (lit) {
          ctx.shadowBlur = 7;
          ctx.shadowColor = `rgba(${theme.glow}, 0.5)`;
        }
        ctx.fill();
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(renderParticles);
    };

    renderParticles();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const handleSelectColor = (color: LampColor) => {
    if (color === currentColor) return;
    setCurrentColor(color);
    currentColorRef.current = color;
    playColorSwitchSound();

    if (isOnRef.current) {
      gsap.fromTo(
        '.svg-light-beam, .ambient-glow',
        { opacity: 0.65 },
        {
          opacity: 1,
          duration: 0.45,
          ease: 'power1.out',
          onComplete: () => {
            gsap.set(['.svg-light-beam', '.ambient-glow'], { clearProps: 'opacity,visibility' });
          }
        }
      );
    }
  };

  const handleToggleSound = () => {
    const next = !isSoundEnabled;
    setIsSoundEnabled(next);
    isSoundEnabledRef.current = next;
    if (next) initAudio();
  };

  const handleSwitchTab = (tab: 'signin' | 'register') => {
    if (activeTab === tab) return;
    setActiveTab(tab);
    setLocalNotice(null);
    onClearAuthError?.();
    if (headerRef.current) {
      gsap.fromTo(
        headerRef.current.querySelectorAll('.card-title, .card-subtitle'),
        { opacity: 0.6, y: -4 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  };

  const handleGoogleAuth = async () => {
    if (googleLoading) return;
    setLocalNotice(null);
    setHighlightGoogle(false);
    onClearAuthError?.();
    setGoogleLoading(true);
    try {
      await onGoogleLogin();
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOn) {
      simulatedPullFnRef.current?.();
      return;
    }
    if (submitLoading || googleLoading) return;
    setLocalNotice(null);
    setHighlightGoogle(false);
    onClearAuthError?.();
    setSubmitLoading(true);
    try {
      if (activeTab === 'register') {
        await onEmailSignUp(userInput, passInput);
      } else {
        await onEmailSignIn(userInput, passInput);
      }
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (submitLoading || googleLoading) return;
    setLocalNotice(null);
    setHighlightGoogle(false);
    onClearAuthError?.();
    const sent = await onPasswordReset(userInput);
    if (sent) {
      setLocalNotice('পাসওয়ার্ড রিসেট লিংক আপনার জিমেইলে পাঠানো হয়েছে (Inbox/Spam চেক করুন)।');
    }
  };

  const handleOtherSocialClick = () => {
    setHighlightGoogle(true);
    setLocalNotice('Net Zen Bd-তে প্রবেশ করতে Gmail/Password অথবা নিচের Google বাটন ব্যবহার করুন।');
  };

  const activeNotice = authError || localNotice;

  return (
    <div
      ref={rootRef}
      className="lamp-login-root"
      data-on={isOn ? 'true' : 'false'}
      data-color={currentColor}
    >
      <div className="ambient-glow" />
      <canvas ref={dustCanvasRef} className="dust-canvas" />

      {/* Controls */}
      <div className="quick-controls">
        <div className="color-palette" id="colorPalette" title="Choose Lamp Color">
          {COLOR_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`color-dot-btn ${opt.dotClass} ${currentColor === opt.id ? 'active' : ''}`}
              data-color={opt.id}
              aria-label={opt.label}
              title={opt.title}
              onClick={() => handleSelectColor(opt.id)}
            />
          ))}
        </div>

        <button
          type="button"
          className="sound-toggle"
          id="soundToggle"
          title="Toggle Sound"
          aria-label="Toggle Sound"
          onClick={handleToggleSound}
        >
          <svg
            className={`sound-icon sound-on ${isSoundEnabled ? '' : 'lamp-hidden'}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
          <svg
            className={`sound-icon sound-off ${isSoundEnabled ? 'lamp-hidden' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        </button>
      </div>

      <main className="scene-container">
        {/* Lamp */}
        <div className="lamp-stage">
          <div className="lamp-wrapper">
            <svg className="lamp-svg" viewBox="0 0 400 500" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="metalArm" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#3e434a" />
                  <stop offset="50%" stopColor="#7a828e" />
                  <stop offset="100%" stopColor="#24272c" />
                </linearGradient>

                <linearGradient id="brassJoint" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffe299" />
                  <stop offset="45%" stopColor="#c99738" />
                  <stop offset="85%" stopColor="#805915" />
                  <stop offset="100%" stopColor="#f5d38a" />
                </linearGradient>

                <linearGradient id="shadeExterior" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#343840" />
                  <stop offset="40%" stopColor="#21252a" />
                  <stop offset="100%" stopColor="#121417" />
                </linearGradient>

                <linearGradient id="shadeHighlight" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                  <stop offset="42%" stopColor="#ffffff" stopOpacity="0.16" />
                  <stop offset="72%" stopColor="#ffffff" stopOpacity="0.025" />
                  <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                </linearGradient>

                <linearGradient id="shadeRim" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#ffd584" />
                  <stop offset="50%" stopColor="#e2ab46" />
                  <stop offset="100%" stopColor="#996a1a" />
                </linearGradient>

                <radialGradient id="reflectorOff" cx="50%" cy="40%" r="70%">
                  <stop offset="0%" stopColor="#2c3036" />
                  <stop offset="55%" stopColor="#1a1d22" />
                  <stop offset="100%" stopColor="#0e1012" />
                </radialGradient>

                <radialGradient id="reflectorOn" cx="50%" cy="40%" r="70%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="35%" stopColor="var(--lamp-glow, #ffe194)" stopOpacity="0.85" />
                  <stop offset="70%" stopColor="var(--lamp-accent, #ffab3d)" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#2a2015" stopOpacity="0.85" />
                </radialGradient>

                <linearGradient id="volumetricBeam" x1="0%" y1="0%" x2="90%" y2="70%">
                  <stop offset="0%" stopColor="var(--beam-start, rgba(255, 220, 130, 0.45))" />
                  <stop offset="25%" stopColor="var(--beam-mid, rgba(255, 195, 90, 0.22))" />
                  <stop offset="65%" stopColor="var(--beam-far, rgba(255, 175, 60, 0.08))" />
                  <stop offset="100%" stopColor="rgba(0, 0, 0, 0)" />
                </linearGradient>

                <filter id="bulbGlowFilter" x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur1" />
                  <feGaussianBlur in="SourceGraphic" stdDeviation="14" result="blur2" />
                  <feMerge>
                    <feMergeNode in="blur2" />
                    <feMergeNode in="blur1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>

                <filter id="beamSoftFilter" x="-10%" y="-10%" width="120%" height="120%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
              </defs>

              <ellipse className="desk-shadow" cx="190" cy="460" rx="90" ry="16" fill="rgba(0, 0, 0, 0.55)" />

              <g className="light-beam-group">
                <polygon
                  className="svg-light-beam"
                  points="182,185 308,225 820,480 340,510"
                  fill="url(#volumetricBeam)"
                  filter="url(#beamSoftFilter)"
                />
              </g>

              <g className="lamp-base-group">
                <ellipse cx="190" cy="445" rx="72" ry="14" fill="#15171a" />
                <ellipse cx="190" cy="443" rx="70" ry="12" fill="url(#metalArm)" />
                <ellipse cx="190" cy="441" rx="66" ry="10" fill="#1c1f24" />
                <ellipse
                  cx="190"
                  cy="439"
                  rx="60"
                  ry="7"
                  fill="none"
                  stroke="#8e949f"
                  strokeOpacity=".22"
                  strokeWidth=".8"
                />
                <circle cx="190" cy="439" r="15" fill="url(#brassJoint)" />
                <circle cx="190" cy="439" r="7" fill="#15171a" />
                <circle cx="190" cy="439" r="3.2" fill="#747b86" />
              </g>

              <g className="lamp-arm-lower">
                <line
                  x1="186"
                  y1="439"
                  x2="156"
                  y2="295"
                  stroke="url(#metalArm)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <line
                  x1="194"
                  y1="439"
                  x2="164"
                  y2="295"
                  stroke="url(#metalArm)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 188 420 Q 175 360 163 305"
                  stroke="#606670"
                  strokeWidth="2"
                  strokeDasharray="3,3"
                  fill="none"
                  opacity="0.6"
                />
              </g>

              <g className="lamp-elbow-joint">
                <circle cx="160" cy="295" r="13" fill="url(#brassJoint)" />
                <circle cx="160" cy="295" r="6" fill="#1c1f24" />
                <circle cx="160" cy="295" r="3.3" fill="#858b94" />
                <line x1="155" y1="295" x2="165" y2="295" stroke="url(#brassJoint)" strokeWidth="2" />
              </g>

              <g className="lamp-arm-upper">
                <line
                  x1="160"
                  y1="295"
                  x2="215"
                  y2="175"
                  stroke="url(#metalArm)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M 190 439 Q 168 360 160 295 Q 190 230 215 175"
                  stroke="#101114"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>

              <g className="lamp-neck">
                <circle cx="215" cy="175" r="11" fill="url(#brassJoint)" />
                <rect
                  x="209"
                  y="162"
                  width="16"
                  height="15"
                  rx="3"
                  fill="url(#metalArm)"
                  transform="rotate(25, 217, 169)"
                />
              </g>

              <g className="lamp-shade-assembly" ref={shadeAssemblyRef} id="shadeAssembly">
                <path
                  className="lamp-shade-body"
                  d="M 182.3 184.6 C 188 135, 220 112, 248 115 C 275 118, 298 155, 307.7 225.4 A 66 22 18 0 1 182.3 184.6 Z"
                  fill="url(#shadeExterior)"
                  stroke="#16181b"
                  strokeWidth="1.8"
                />

                <path
                  className="shade-enamel-highlight"
                  d="M 187 181 C 193 139, 221 119, 247 120 C 267 122, 286 144, 297 178 C 271 163, 224 153, 187 181 Z"
                  fill="url(#shadeHighlight)"
                />
                <path
                  d="M 204 148 C 216 125, 235 119, 251 122"
                  fill="none"
                  stroke="#aeb5c2"
                  strokeOpacity=".17"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                />

                <ellipse
                  className="shade-reflector-off"
                  cx="245"
                  cy="205"
                  rx="66"
                  ry="22"
                  transform="rotate(18, 245, 205)"
                  fill="url(#reflectorOff)"
                />

                <ellipse
                  className="shade-reflector-on"
                  cx="245"
                  cy="205"
                  rx="66"
                  ry="22"
                  transform="rotate(18, 245, 205)"
                  fill="url(#reflectorOn)"
                />

                <ellipse
                  className="reflector-detail"
                  cx="245"
                  cy="205"
                  rx="49"
                  ry="14"
                  transform="rotate(18, 245, 205)"
                  fill="none"
                  stroke="#fff3ce"
                  strokeOpacity=".16"
                  strokeWidth=".8"
                />

                <ellipse
                  cx="245"
                  cy="205"
                  rx="66"
                  ry="22"
                  transform="rotate(18, 245, 205)"
                  fill="none"
                  stroke="rgba(255, 213, 132, 0.25)"
                  strokeWidth="1"
                />

                <path
                  className="shade-rim-trim"
                  d="M 182.3 184.6 A 66 22 18 0 0 307.7 225.4"
                  stroke="url(#shadeRim)"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                />

                <g className="bulb-unit" id="bulbUnit">
                  <ellipse
                    className="bulb-glass"
                    cx="245"
                    cy="195"
                    rx="14"
                    ry="17"
                    transform="rotate(18, 245, 195)"
                    fill="rgba(255, 255, 255, 0.08)"
                    stroke="rgba(255, 255, 255, 0.25)"
                    strokeWidth="1"
                  />
                  <path
                    d="M 239 190 Q 242 181 247 183"
                    fill="none"
                    stroke="#fff"
                    strokeOpacity=".55"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <path
                    ref={bulbFilamentRef}
                    className="bulb-filament"
                    d="M 241 189 Q 245 183 249 189"
                    stroke="#555"
                    strokeWidth="1.8"
                    fill="none"
                  />
                  <circle
                    ref={bulbGlowRef}
                    className="bulb-glow-core"
                    cx="245"
                    cy="188"
                    r="11"
                    fill="var(--lamp-glow, #ffe194)"
                    filter="url(#bulbGlowFilter)"
                    opacity="0"
                  />
                </g>

                <g className="cord-socket-grommet">
                  <rect
                    x="242"
                    y="206"
                    width="6"
                    height="6"
                    rx="1.5"
                    fill="url(#brassJoint)"
                    stroke="#68420e"
                    strokeWidth="0.8"
                  />
                  <circle cx="245" cy="212" r="3" fill="#ffe299" stroke="#7a5513" strokeWidth="0.8" />
                  <circle cx="245" cy="212" r="1.3" fill="#181105" />
                </g>
              </g>

              {/* Pull String System */}
              <g className="pull-cord-system">
                <path
                  ref={elasticCordRef}
                  className="elastic-cord-path"
                  id="elasticCord"
                  d="M 245 212 L 245 300"
                  stroke="#e8bb54"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />

                <g ref={cordBeadRef} className="cord-bead-group" id="cordBead">
                  <circle className="bead-aura" cx="0" cy="0" r="16" fill="var(--lamp-accent)" opacity="0" />
                  <path
                    className="bead-shape"
                    d="M -4 -8 L 4 -8 L 7 6 C 7 10, -7 10, -7 6 Z"
                    fill="url(#brassJoint)"
                    stroke="#7a5513"
                    strokeWidth="0.8"
                  />
                  <ellipse cx="2" cy="0" rx="2" ry="4" fill="#fff" opacity="0.5" />
                  <circle
                    ref={cordHitRef}
                    className="cord-hit-area"
                    id="cordHit"
                    cx="0"
                    cy="0"
                    r="32"
                    fill="transparent"
                  />
                </g>
              </g>
            </svg>

            <div className="cord-tooltip" id="cordTooltip">
              <span>Pull string to turn on</span>
              <div className="tooltip-arrow" />
            </div>
          </div>
        </div>

        {/* Login Form */}
        <div className="form-stage" ref={formStageRef}>
          <div className="login-card" ref={loginCardRef} id="lampLoginCard">
            <div className="card-header" ref={headerRef}>
              <h1 className="card-title">
                {activeTab === 'signin' ? 'Net Zen Bd' : 'Join Net Zen Bd'}
              </h1>
              <p className="card-subtitle">
                {activeTab === 'signin'
                  ? 'Sign in to continue to your Net Zen Bd account'
                  : 'Create an account to get started on Net Zen Bd'}
              </p>
            </div>

            <div className="auth-tabs" data-active={activeTab}>
              <button
                type="button"
                className={`auth-tab ${activeTab === 'signin' ? 'active' : ''}`}
                data-tab="signin"
                onClick={() => handleSwitchTab('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`auth-tab ${activeTab === 'register' ? 'active' : ''}`}
                data-tab="register"
                onClick={() => handleSwitchTab('register')}
              >
                Sign Up
              </button>
              <div className="tab-slider" id="tabSlider" />
            </div>

            <form className="auth-form" autoComplete="off" onSubmit={handleFormSubmit}>
              <div className="form-group">
                <label htmlFor="userField">Gmail or Email</label>
                <div className="input-wrapper">
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  <input
                    type="email"
                    id="userField"
                    placeholder="Enter your Gmail or email"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div className="label-row">
                  <label htmlFor="passField">Password</label>
                  <a href="#forgot" className="forgot-link" onClick={handleForgotPassword}>
                    Forgot?
                  </a>
                </div>
                <div className="input-wrapper">
                  <svg className="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="passField"
                    placeholder="Enter password"
                    value={passInput}
                    onChange={(e) => setPassInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="eye-toggle"
                    aria-label="Toggle password visibility"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    <svg
                      className={`eye-icon eye-show ${showPassword ? 'lamp-hidden' : ''}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <svg
                      className={`eye-icon eye-hide ${showPassword ? '' : 'lamp-hidden'}`}
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="options-row">
                <label className="custom-checkbox">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="checkbox-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span className="checkbox-label">Remember me</span>
                </label>
              </div>

              {activeNotice && (
                <div className={`lamp-notice ${authError ? 'lamp-notice-error' : ''}`}>
                  {activeNotice}
                </div>
              )}

              <button type="submit" className="submit-btn" id="submitBtn" disabled={submitLoading}>
                <span className="btn-glow-layer" />
                {submitLoading ? (
                  <div className="btn-spinner" />
                ) : (
                  <span className="btn-content">
                    <span className="btn-text">
                      {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
                    </span>
                    <svg className="btn-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </span>
                )}
              </button>

              <div className="auth-divider">
                <span className="divider-line" />
                <span className="divider-text">or continue with</span>
                <span className="divider-line" />
              </div>

              <div className="social-row">
                <button
                  type="button"
                  className={`social-btn ${highlightGoogle ? 'social-btn-highlight' : ''}`}
                  title={activeTab === 'register' ? 'Sign up with Google' : 'Sign in with Google'}
                  aria-label="Continue with Google"
                  disabled={googleLoading}
                  onClick={handleGoogleAuth}
                >
                  {googleLoading ? (
                    <div className="social-spinner" />
                  ) : (
                    <svg viewBox="0 0 24 24">
                      <path
                        fill="#EA4335"
                        d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.5 8.9 5 12 5z"
                      />
                      <path
                        fill="#4285F4"
                        d="M23.5 12.3c0-.8-.1-1.7-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.3 14.7c-.2-.7-.4-1.5-.4-2.7s.1-2 .4-2.7L1.6 6.4C.6 8.3 0 10.1 0 12s.6 3.7 1.6 5.6l3.7-2.9z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.5-6.7-5.3L1.6 16c1.9 3.8 5.8 7 10.4 7z"
                      />
                    </svg>
                  )}
                </button>
                <button
                  type="button"
                  className="social-btn"
                  title="Sign in with GitHub"
                  aria-label="Sign in with GitHub"
                  onClick={handleOtherSocialClick}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  className="social-btn"
                  title="Sign in with Apple"
                  aria-label="Sign in with Apple"
                  onClick={handleOtherSocialClick}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.89c.63-.78 1.06-1.86.94-2.94-1 .04-2.13.67-2.77 1.45-.58.68-1.08 1.79-.94 2.84 1.12.09 2.14-.57 2.77-1.35z" />
                  </svg>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
