import { useEffect, useRef } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathMessageProps {
  content: string;
  className?: string;
}

export function MathMessage({ content, className = '' }: MathMessageProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Process the content to render markdown and LaTeX
    const processedContent = renderContent(content);
    containerRef.current.innerHTML = processedContent;
  }, [content]);

  return (
    <div
      ref={containerRef}
      className={`math-content prose prose-sm max-w-none ${className}`}
      style={{
        lineHeight: '1.6',
        wordWrap: 'break-word',
        overflowWrap: 'break-word',
      }}
    />
  );
}

/**
 * Renders markdown and mathematical expressions in text.
 * Supports both inline ($...$) and display ($$...$$) math, plus markdown formatting.
 */
function renderContent(text: string): string {
  if (!text) return '';

  // Process line by line to handle markdown and math together
  const result = processContentWithMath(text);
  
  return result;
}

/**
 * Process content with both markdown and math rendering inline
 */
function processContentWithMath(text: string): string {
  // Split into lines
  const lines = text.split('\n');
  const processedLines: string[] = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Handle numbered lists (1. item)
    if (/^\d+\.\s+/.test(line)) {
      if (!inList) {
        processedLines.push('<ol class="list-decimal ml-6 my-2 space-y-1">');
        inList = true;
      }
      const content = line.replace(/^\d+\.\s+/, '');
      processedLines.push(`<li class="pl-2">${processLineWithMath(content)}</li>`);
      
      if (i === lines.length - 1 || !/^(\d+\.\s+|\*\s+|-\s+)/.test(lines[i + 1])) {
        processedLines.push('</ol>');
        inList = false;
      }
    }
    // Handle bullet lists (* item or - item)
    else if (/^[*-]\s+/.test(line)) {
      if (!inList) {
        processedLines.push('<ul class="list-disc ml-6 my-2 space-y-1">');
        inList = true;
      }
      const content = line.replace(/^[*-]\s+/, '');
      processedLines.push(`<li class="pl-2">${processLineWithMath(content)}</li>`);
      
      if (i === lines.length - 1 || !/^(\d+\.\s+|\*\s+|-\s+)/.test(lines[i + 1])) {
        processedLines.push('</ul>');
        inList = false;
      }
    }
    // Handle headers (## Header)
    else if (/^#{1,6}\s+/.test(line)) {
      const level = line.match(/^#{1,6}/)?.[0].length || 1;
      const content = line.replace(/^#{1,6}\s+/, '');
      processedLines.push(`<h${level} class="font-black text-lg mt-4 mb-2">${processLineWithMath(content)}</h${level}>`);
    }
    // Regular line
    else {
      if (line.trim() === '') {
        processedLines.push('<br>');
      } else {
        processedLines.push(processLineWithMath(line));
      }
    }
  }

  return processedLines.join('\n');
}

/**
 * Process a single line with math and markdown formatting
 */
function processLineWithMath(line: string): string {
  const result: string[] = [];
  let currentIndex = 0;
  const lineLength = line.length;

  while (currentIndex < lineLength) {
    // Look for display math ($$...$$) first
    const displayMathStart = line.indexOf('$$', currentIndex);
    
    if (displayMathStart !== -1 && displayMathStart === currentIndex) {
      const displayMathEnd = line.indexOf('$$', displayMathStart + 2);
      
      if (displayMathEnd !== -1) {
        const mathContent = line.substring(displayMathStart + 2, displayMathEnd);
        try {
          const rendered = katex.renderToString(mathContent, {
            displayMode: true,
            throwOnError: false,
            errorColor: '#cc0000',
          });
          result.push(`<div class="my-3">${rendered}</div>`);
          currentIndex = displayMathEnd + 2;
          continue;
        } catch (error) {
          console.error('KaTeX display math error:', error);
          result.push(escapeHtml(`$$${mathContent}$$`));
          currentIndex = displayMathEnd + 2;
          continue;
        }
      }
    }

    // Look for inline math ($...$)
    const inlineMathStart = line.indexOf('$', currentIndex);
    
    if (inlineMathStart !== -1) {
      // Add text before the math (with markdown processing)
      const textBefore = line.substring(currentIndex, inlineMathStart);
      result.push(processBoldAndItalic(textBefore));
      
      const inlineMathEnd = line.indexOf('$', inlineMathStart + 1);
      
      if (inlineMathEnd !== -1) {
        const mathContent = line.substring(inlineMathStart + 1, inlineMathEnd);
        
        // Skip if it looks like a currency amount (e.g., $50)
        if (/^\d+(\.\d+)?$/.test(mathContent.trim())) {
          result.push(escapeHtml(line.substring(inlineMathStart, inlineMathEnd + 1)));
          currentIndex = inlineMathEnd + 1;
          continue;
        }
        
        try {
          const rendered = katex.renderToString(mathContent, {
            displayMode: false,
            throwOnError: false,
            errorColor: '#cc0000',
          });
          result.push(rendered);
          currentIndex = inlineMathEnd + 1;
          continue;
        } catch (error) {
          console.error('KaTeX inline math error:', error);
          result.push(escapeHtml(`$${mathContent}$`));
          currentIndex = inlineMathEnd + 1;
          continue;
        }
      } else {
        // No closing $, treat as regular text
        result.push(escapeHtml('$'));
        currentIndex = inlineMathStart + 1;
        continue;
      }
    }

    // No more math expressions, add remaining text with markdown
    result.push(processBoldAndItalic(line.substring(currentIndex)));
    break;
  }

  return result.join('');
}



/**
 * Process bold (**text**) and italic (*text*) markdown
 */
function processBoldAndItalic(text: string): string {
  let result = escapeHtml(text);
  
  // Bold (**text** or __text__)
  result = result.replace(/\*\*(.+?)\*\*/g, '<strong class="font-black">$1</strong>');
  result = result.replace(/__(.+?)__/g, '<strong class="font-black">$1</strong>');
  
  // Italic (*text* or _text_) - but not part of bold
  result = result.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
  result = result.replace(/(?<!_)_([^_]+?)_(?!_)/g, '<em>$1</em>');
  
  // Inline code (`code`)
  result = result.replace(/`([^`]+?)`/g, '<code class="bg-gray-100 px-1 py-0.5 rounded text-sm">$1</code>');
  
  return result;
}

/**
 * Escapes HTML special characters to prevent XSS
 */
function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
