/**
 * TextCursor Component - Mathematical Cursor Trail
 * 
 * A beautiful cursor trail effect that displays mathematical symbols and numbers
 * following the mouse movement. The symbols change every few drops to create
 * a cohesive trail of the same symbol before switching. Perfect for educational applications.
 * 
 * Usage Examples:
 * 
 * // Random mathematical symbols that change every few drops (default behavior)
 * <TextCursor />
 * 
 * // Specific symbol (always the same)
 * <TextCursor text="π" />
 * 
 * // Custom configuration
 * <TextCursor
 *   text="∑"
 *   spacing={100}
 *   followMouseDirection={false}
 *   randomFloat={false}
 *   exitDuration={0.5}
 *   removalInterval={30}
 *   maxPoints={15}
 * />
 * 
 * Props:
 * - text: Specific symbol to display (optional - uses cohesive batches of random math symbols if not provided)
 * - spacing: Distance between trail points (default: 80)
 * - followMouseDirection: Whether symbols rotate to follow mouse direction (default: true)
 * - randomFloat: Whether symbols have floating animation (default: true)
 * - exitDuration: How long symbols take to fade out (default: 0.3)
 * - removalInterval: How often to remove old trail points in ms (default: 20)
 * - maxPoints: Maximum number of trail points (default: 10)
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import './TextCursor.css';

interface TextCursorProps {
  text?: string;
  spacing?: number;
  followMouseDirection?: boolean;
  randomFloat?: boolean;
  exitDuration?: number;
  removalInterval?: number;
  maxPoints?: number;
}

interface TrailItem {
  id: number;
  x: number;
  y: number;
  angle: number;
  symbol: string;
  randomX?: number;
  randomY?: number;
  randomRotate?: number;
}

// Mathematical symbols suitable for Malaysian secondary school students
const mathSymbols = ['π', '√', '×', '÷', '±', '≤', '≥', '≈', '∞', '°', '%', '²', '³', 'x', 'y', 'z', 'a', 'b', 'c', '=', '+', '-', '(', ')', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

const TextCursor: React.FC<TextCursorProps> = ({
  text,
  spacing = 80,
  followMouseDirection = true,
  randomFloat = true,
  exitDuration = 0.3,
  removalInterval = 20,
  maxPoints = 10
}) => {
  const [trail, setTrail] = useState<TrailItem[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const lastMoveTimeRef = useRef<number>(Date.now());
  const idCounter = useRef<number>(0);
  const lastSymbolRef = useRef<string>('');

  const handleMouseMove = useCallback((e: MouseEvent) => {
    // Function to get a new mathematical symbol (different from the last one)
    const getNewMathSymbol = () => {
      if (text) return text; // If specific text is provided, always use it
      
      let newSymbol;
      do {
        newSymbol = mathSymbols[Math.floor(Math.random() * mathSymbols.length)];
      } while (newSymbol === lastSymbolRef.current && mathSymbols.length > 1);
      
      lastSymbolRef.current = newSymbol;
      return newSymbol;
    };
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    setTrail(prev => {
      const newTrail = [...prev];

      const createRandomData = () =>
        randomFloat
          ? {
              randomX: Math.random() * 10 - 5,
              randomY: Math.random() * 10 - 5,
              randomRotate: Math.random() * 10 - 5
            }
          : {};

      if (newTrail.length === 0) {
        newTrail.push({
          id: idCounter.current++,
          x: mouseX,
          y: mouseY,
          angle: 0,
          symbol: getNewMathSymbol(),
          ...createRandomData()
        });
      } else {
        const last = newTrail[newTrail.length - 1];
        const dx = mouseX - last.x;
        const dy = mouseY - last.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance >= spacing) {
          const rawAngle = (Math.atan2(dy, dx) * 180) / Math.PI;

          const computedAngle = followMouseDirection ? rawAngle : 0;
          const steps = Math.floor(distance / spacing);

          for (let i = 1; i <= steps; i++) {
            const t = (spacing * i) / distance;
            const newX = last.x + dx * t;
            const newY = last.y + dy * t;

            newTrail.push({
              id: idCounter.current++,
              x: newX,
              y: newY,
              angle: computedAngle,
              symbol: getNewMathSymbol(),
              ...createRandomData()
            });
          }
        }
      }

      if (newTrail.length > maxPoints) {
        return newTrail.slice(newTrail.length - maxPoints);
      }
      return newTrail;
    });

    lastMoveTimeRef.current = Date.now();
  }, [spacing, followMouseDirection, randomFloat, maxPoints, text]);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, [handleMouseMove]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Date.now() - lastMoveTimeRef.current > 100) {
        setTrail(prev => (prev.length > 0 ? prev.slice(1) : prev));
      }
    }, removalInterval);
    return () => clearInterval(interval);
  }, [removalInterval]);

  return (
    <div ref={containerRef} className="text-cursor-container">
      <div className="text-cursor-inner">
        <AnimatePresence>
          {trail.map(item => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 1, rotate: item.angle }}
              animate={{
                opacity: 1,
                scale: 1,
                x: randomFloat ? [0, item.randomX || 0, 0] : 0,
                y: randomFloat ? [0, item.randomY || 0, 0] : 0,
                rotate: randomFloat ? [item.angle, item.angle + (item.randomRotate || 0), item.angle] : item.angle
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                opacity: { duration: exitDuration, ease: 'easeOut' },
                ...(randomFloat && {
                  x: { duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' },
                  y: { duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' },
                  rotate: { duration: 2, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }
                })
              }}
              className="text-cursor-item"
              style={{ left: item.x, top: item.y }}
            >
              {item.symbol}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default TextCursor;