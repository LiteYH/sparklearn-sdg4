import type { CSSProperties, ReactNode } from 'react';
import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { Clock, BookOpen, Star } from 'lucide-react';

import './BubbleMenu.css';

type MenuItem = {
  label: string;
  onClick?: () => void;
  ariaLabel?: string;
  rotation?: number;
  hoverStyles?: {
    bgColor?: string;
    textColor?: string;
  };
  // Lesson-specific properties
  description?: string;
  duration?: string;
  difficulty?: string;
  progress?: number;
  recommended?: boolean;
};

export type BubbleMenuProps = {
  logo?: ReactNode | string;
  onMenuClick?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
  menuAriaLabel?: string;
  menuBg?: string;
  menuContentColor?: string;
  useFixedPosition?: boolean;
  items?: MenuItem[];
  animationEase?: string;
  animationDuration?: number;
  staggerDelay?: number;
  startOpen?: boolean;
  hideControls?: boolean; // New prop to hide logo and menu button
};

const DEFAULT_ITEMS: MenuItem[] = [
  {
    label: 'home',
    ariaLabel: 'Home',
    rotation: -8,
    hoverStyles: { bgColor: '#3b82f6', textColor: '#ffffff' }
  },
  {
    label: 'about',
    ariaLabel: 'About',
    rotation: 8,
    hoverStyles: { bgColor: '#10b981', textColor: '#ffffff' }
  },
  {
    label: 'projects',
    ariaLabel: 'Documentation',
    rotation: 8,
    hoverStyles: { bgColor: '#f59e0b', textColor: '#ffffff' }
  },
  {
    label: 'blog',
    ariaLabel: 'Blog',
    rotation: 8,
    hoverStyles: { bgColor: '#ef4444', textColor: '#ffffff' }
  },
  {
    label: 'contact',
    ariaLabel: 'Contact',
    rotation: -8,
    hoverStyles: { bgColor: '#8b5cf6', textColor: '#ffffff' }
  }
];

export default function BubbleMenu({
  logo,
  onMenuClick,
  className,
  style,
  menuAriaLabel = 'Toggle menu',
  menuBg = '#fff',
  menuContentColor = '#111',
  useFixedPosition = false,
  items,
  animationEase = 'back.out(1.5)',
  animationDuration = 0.5,
  staggerDelay = 0.12,
  startOpen = false,
  hideControls = false
}: BubbleMenuProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(startOpen);
  const [showOverlay, setShowOverlay] = useState(startOpen);

  const overlayRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<HTMLButtonElement[]>([]);
  const labelRefs = useRef<HTMLSpanElement[]>([]);

  const menuItems = items?.length ? items : DEFAULT_ITEMS;
  const containerClassName = ['bubble-menu', useFixedPosition ? 'fixed' : 'absolute', className]
    .filter(Boolean)
    .join(' ');

  const handleToggle = () => {
    const nextState = !isMenuOpen;
    if (nextState) setShowOverlay(true);
    setIsMenuOpen(nextState);
    onMenuClick?.(nextState);
  };

  useEffect(() => {
    const overlay = overlayRef.current;
    const bubbles = bubblesRef.current.filter(Boolean);
    const labels = labelRefs.current.filter(Boolean);

    if (!overlay || !bubbles.length) return;

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.set(bubbles, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(labels, { y: 24, autoAlpha: 0 });

      bubbles.forEach((bubble, i) => {
        const delay = i * staggerDelay + gsap.utils.random(-0.05, 0.05);
        const tl = gsap.timeline({ delay });

        tl.to(bubble, {
          scale: 1,
          duration: animationDuration,
          ease: animationEase
        });
        if (labels[i]) {
          tl.to(
            labels[i],
            {
              y: 0,
              autoAlpha: 1,
              duration: animationDuration,
              ease: 'power3.out'
            },
            `-=${animationDuration * 0.9}`
          );
        }
      });
    } else if (showOverlay) {
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.to(labels, {
        y: 24,
        autoAlpha: 0,
        duration: 0.2,
        ease: 'power3.in'
      });
      gsap.to(bubbles, {
        scale: 0,
        duration: 0.2,
        ease: 'power3.in',
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          setShowOverlay(false);
        }
      });
    }
  }, [isMenuOpen, showOverlay, animationEase, animationDuration, staggerDelay]);

  useEffect(() => {
    const handleResize = () => {
      if (isMenuOpen) {
        const bubbles = bubblesRef.current.filter(Boolean);
        const isDesktop = window.innerWidth >= 900;

        bubbles.forEach((bubble, i) => {
          const item = menuItems[i];
          if (bubble && item) {
            const rotation = isDesktop ? (item.rotation ?? 0) : 0;
            gsap.set(bubble, { rotation });
          }
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMenuOpen, menuItems]);

  return (
    <>
      {!hideControls && (
        <nav className={containerClassName} style={style} aria-label="Course navigation">
          <div className="bubble logo-bubble" aria-label="Logo" style={{ background: menuBg }}>
            <span className="logo-content">
              {typeof logo === 'string' ? <img src={logo} alt="Logo" className="bubble-logo" /> : logo}
            </span>
          </div>

          <button
            type="button"
            className={`bubble toggle-bubble menu-btn ${isMenuOpen ? 'open' : ''}`}
            onClick={handleToggle}
            aria-label={menuAriaLabel}
            aria-pressed={isMenuOpen}
            style={{ background: menuBg }}
          >
            <span className="menu-line" style={{ background: menuContentColor }} />
            <span className="menu-line short" style={{ background: menuContentColor }} />
          </button>
        </nav>
      )}
      {showOverlay && (
        <div
          ref={overlayRef}
          className={`bubble-menu-items ${useFixedPosition ? 'fixed' : 'absolute'}`}
          aria-hidden={!isMenuOpen}
        >
          <ul className="pill-list" role="menu" aria-label="Course links">
            {menuItems.map((item, idx) => (
              <li key={idx} role="none" className="pill-col">
                <button
                  role="menuitem"
                  onClick={() => {
                    item.onClick?.();
                    handleToggle();
                  }}
                  aria-label={item.ariaLabel || item.label}
                  className="pill-link"
                  style={
                    {
                      '--item-rot': `${Math.min(Math.abs(item.rotation ?? 0), 3) * (item.rotation && item.rotation < 0 ? -1 : 1)}deg`,
                      '--pill-bg': '#67e8f9',
                      '--pill-color': '#000000',
                      '--hover-bg': '#22d3ee',
                      '--hover-color': '#000000',
                      border: '4px solid #000000',
                      boxShadow: '6px 6px 0px 0px rgba(0,0,0,1)',
                      fontWeight: '900'
                    } as CSSProperties
                  }
                  ref={el => {
                    if (el) bubblesRef.current[idx] = el;
                  }}
                >
                  <span
                    className="pill-label"
                    ref={el => {
                      if (el) labelRefs.current[idx] = el;
                    }}
                  >
                    {item.recommended && (
                      <div className="lesson-badge">
                        <Star size={12} fill="currentColor" />
                        Recommended
                      </div>
                    )}
                    
                    <h3 className="lesson-title">{item.label}</h3>
                    
                    {item.description && (
                      <p className="lesson-description">{item.description}</p>
                    )}
                    
                    <div className="lesson-meta">
                      {item.duration && (
                        <div className="lesson-meta-item">
                          <Clock size={16} />
                          <span>{item.duration}</span>
                        </div>
                      )}
                      {item.difficulty && (
                        <div className="lesson-meta-item">
                          <BookOpen size={16} />
                          <span 
                            className="lesson-difficulty"
                            style={{
                              color: item.difficulty === 'beginner' 
                                ? '#10b981' 
                                : item.difficulty === 'intermediate'
                                ? '#f59e0b'
                                : '#ef4444'
                            }}
                          >
                            {item.difficulty.charAt(0).toUpperCase() + item.difficulty.slice(1)}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    {item.progress !== undefined && item.progress > 0 && (
                      <div className="lesson-progress">
                        <div 
                          className="lesson-progress-bar" 
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                    
                    <div className="lesson-button">
                      {item.progress && item.progress > 0 ? 'Continue' : 'Start'} Lesson
                    </div>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
