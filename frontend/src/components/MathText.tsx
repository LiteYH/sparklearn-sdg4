import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathTextProps {
  children: string;
  className?: string;
  display?: boolean;
}

/**
 * Component for rendering text with LaTeX math expressions.
 * Supports both inline ($...$) and display ($$...$$) math.
 */
export default function MathText({ children, className = '', display = false }: MathTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    
    // If display mode is explicitly set and content has no delimiters, wrap it
    let content = children;
    if (display && !content.includes('$$') && !content.includes('\\[')) {
      content = `$$${content}$$`;
    }

    // Set the text content first
    container.textContent = content;

    // Render math expressions using KaTeX
    const parts: Array<{ type: 'text' | 'math'; content: string; display: boolean }> = [];
    let currentIndex = 0;
    const text = content;

    // Parse delimiters: $$...$$ (display), $...$ (inline), \[...\] (display), \(...\) (inline)
    const delimiters = [
      { left: '$$', right: '$$', display: true },
      { left: '\\[', right: '\\]', display: true },
      { left: '$', right: '$', display: false },
      { left: '\\(', right: '\\)', display: false },
    ];

    while (currentIndex < text.length) {
      let foundDelimiter = false;

      for (const delimiter of delimiters) {
        if (text.substring(currentIndex, currentIndex + delimiter.left.length) === delimiter.left) {
          // Skip if it's a $ inside $$ (already processed)
          if (delimiter.left === '$' && text.substring(currentIndex, currentIndex + 2) === '$$') {
            continue;
          }

          const endIndex = text.indexOf(delimiter.right, currentIndex + delimiter.left.length);
          if (endIndex !== -1) {
            const mathContent = text.substring(
              currentIndex + delimiter.left.length,
              endIndex
            );
            parts.push({ type: 'math', content: mathContent, display: delimiter.display });
            currentIndex = endIndex + delimiter.right.length;
            foundDelimiter = true;
            break;
          }
        }
      }

      if (!foundDelimiter) {
        // Find the next delimiter
        let nextDelimiterIndex = text.length;
        for (const delimiter of delimiters) {
          const index = text.indexOf(delimiter.left, currentIndex);
          if (index !== -1 && index < nextDelimiterIndex) {
            nextDelimiterIndex = index;
          }
        }

        const textContent = text.substring(currentIndex, nextDelimiterIndex);
        if (textContent) {
          parts.push({ type: 'text', content: textContent, display: false });
        }
        currentIndex = nextDelimiterIndex;
      }
    }

    // Clear container and render parts
    container.innerHTML = '';
    parts.forEach((part) => {
      if (part.type === 'math') {
        const span = document.createElement('span');
        try {
          katex.render(part.content, span, {
            displayMode: part.display,
            throwOnError: false,
            output: 'html',
          });
        } catch (e) {
          console.error('KaTeX rendering error:', e);
          span.textContent = part.content;
        }
        container.appendChild(span);
      } else {
        const textNode = document.createTextNode(part.content);
        container.appendChild(textNode);
      }
    });
  }, [children, display]);

  return <div ref={containerRef} className={className} />;
}
