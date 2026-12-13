// TextType — typewriter text effect (react-bits).
// Source: DavidHDev/react-bits — https://github.com/DavidHDev/react-bits
// License: MIT + Commons Clause License Condition v1.0 (kept as-is from upstream)
'use client';

import { observeSceneVisibility } from "./observeSceneVisibility";
import { type ElementType, useEffect, useRef, useState, createElement, useMemo, useCallback } from 'react';
import { gsap } from 'gsap';
import './TextType.css';

interface TextTypeProps {
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorCharacter?: string | React.ReactNode;
  cursorBlinkDuration?: number;
  cursorClassName?: string;
  text: string | string[];
  as?: ElementType;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  loop?: boolean;
  textColors?: string[];
  variableSpeed?: { min: number; max: number };
  onSentenceComplete?: (sentence: string, index: number) => void;
  startOnVisible?: boolean;
  reverseMode?: boolean;
  /** Type each sentence once and KEEP it (no deleting, no looping); sentences
   *  render as separate spans so per-sentence textColors still apply. */
  accumulate?: boolean;
  /** In accumulate mode, lay out whole phrases before revealing their letters. */
  phraseBreak?: RegExp;
}

const TextType = ({
  text,
  as: Component = 'div',
  typingSpeed = 50,
  initialDelay = 0,
  pauseDuration = 2000,
  deletingSpeed = 30,
  loop = true,
  className = '',
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorCharacter = '|',
  cursorClassName = '',
  cursorBlinkDuration = 0.5,
  textColors = [],
  variableSpeed,
  onSentenceComplete,
  startOnVisible = false,
  reverseMode = false,
  accumulate = false,
  phraseBreak,
  ...props
}: TextTypeProps & React.HTMLAttributes<HTMLElement>) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentCharIndex, setCurrentCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [currentTextIndex, setCurrentTextIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(!startOnVisible);
  const [cursor, setCursor] = useState<HTMLSpanElement | null>(null);
  const containerRef = useRef<HTMLElement>(null);

  const textArray = useMemo(() => (Array.isArray(text) ? text : [text]), [text]);

  const getRandomSpeed = useCallback(() => {
    if (!variableSpeed) return typingSpeed;
    const { min, max } = variableSpeed;
    return Math.random() * (max - min) + min;
  }, [variableSpeed, typingSpeed]);

  const getCurrentTextColor = () => {
    if (textColors.length === 0) return 'inherit';
    return textColors[currentTextIndex % textColors.length];
  };

  useEffect(() => {
    if (!startOnVisible || !containerRef.current) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [startOnVisible]);

  useEffect(() => {
    if (cursor) {
      gsap.set(cursor, { opacity: 1 });
      const blink = gsap.to(cursor, {
        opacity: 0,
        duration: cursorBlinkDuration,
        repeat: -1,
        yoyo: true,
        ease: 'power2.inOut'
      });
      const stop = observeSceneVisibility(cursor, (visible: boolean) => blink.paused(!visible));
      return () => {
        stop();
        blink.kill();
      };
    }
  }, [cursor, cursorBlinkDuration]);

  useEffect(() => {
    if (!isVisible) return;

    let timeout: ReturnType<typeof setTimeout>;

    const currentText = textArray[currentTextIndex];
    const processedText = reverseMode ? currentText.split('').reverse().join('') : currentText;

    const executeTypingAnimation = () => {
      if (isDeleting) {
        if (displayedText === '') {
          setIsDeleting(false);
          if (currentTextIndex === textArray.length - 1 && !loop) {
            return;
          }

          if (onSentenceComplete) {
            onSentenceComplete(textArray[currentTextIndex], currentTextIndex);
          }

          setCurrentTextIndex(prev => (prev + 1) % textArray.length);
          setCurrentCharIndex(0);
          timeout = setTimeout(() => {}, pauseDuration);
        } else {
          timeout = setTimeout(() => {
            setDisplayedText(prev => prev.slice(0, -1));
          }, deletingSpeed);
        }
      } else {
        if (currentCharIndex < processedText.length) {
          timeout = setTimeout(
            () => {
              setDisplayedText(prev => prev + processedText[currentCharIndex]);
              setCurrentCharIndex(prev => prev + 1);
            },
            variableSpeed ? getRandomSpeed() : typingSpeed
          );
        } else if (textArray.length >= 1) {
          if (accumulate) {
            // Type-once mode: freeze this sentence, keep typing the next one.
            if (currentTextIndex === textArray.length - 1) return; // all done
            timeout = setTimeout(() => {
              if (onSentenceComplete) {
                onSentenceComplete(textArray[currentTextIndex], currentTextIndex);
              }
              setCurrentTextIndex(prev => prev + 1);
              setCurrentCharIndex(0);
              setDisplayedText('');
            }, pauseDuration);
          } else if (!loop && currentTextIndex === textArray.length - 1) {
            return;
          } else {
            timeout = setTimeout(() => {
              setIsDeleting(true);
            }, pauseDuration);
          }
        }
      }
    };

    if (currentCharIndex === 0 && !isDeleting && displayedText === '') {
      timeout = setTimeout(executeTypingAnimation, initialDelay);
    } else {
      executeTypingAnimation();
    }

    return () => clearTimeout(timeout);
  }, [
    currentCharIndex,
    displayedText,
    isDeleting,
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    textArray,
    currentTextIndex,
    loop,
    initialDelay,
    isVisible,
    reverseMode,
    variableSpeed,
    onSentenceComplete
  ]);

  const shouldHideCursor =
    hideCursorWhileTyping && (currentCharIndex < textArray[currentTextIndex].length || isDeleting);
  const caret = showCursor && (
    <span ref={setCursor} aria-hidden="true"
      className={`text-type__cursor ${cursorClassName} ${shouldHideCursor ? 'text-type__cursor--hidden' : ''}`}>
      {cursorCharacter}
    </span>
  );

  function renderSentence(sentence: string, index: number) {
    const active = index === currentTextIndex;
    let remaining = active ? displayedText.length : index < currentTextIndex ? sentence.length : 0;
    return (
      <span key={index} style={{ color: textColors[index % textColors.length] || 'inherit' }}>
        {sentence.split(phraseBreak!).map((phrase, part) => {
          const count = Math.max(0, remaining);
          const atCursor = active && (remaining > 0 || part === 0) && remaining <= phrase.length;
          remaining -= phrase.length;
          return (
            <span key={part} className="text-type__phrase" data-rest={phrase.slice(count)}>
              {phrase.slice(0, count)}{atCursor && caret}
            </span>
          );
        })}
      </span>
    );
  }

  return createElement(
    Component,
    {
      ref: containerRef,
      className: `text-type ${className}`,
      ...props
    },
    accumulate && phraseBreak ? (
      <span className="text-type__content">{textArray.map(renderSentence)}</span>
    ) : (
      <span className="text-type__content">
        {accumulate && textArray.slice(0, currentTextIndex).map((sentence, index) => (
          <span key={index} style={{ color: textColors[index % textColors.length] || 'inherit' }}>
            {sentence}
          </span>
        ))}
        <span style={{ color: getCurrentTextColor() || 'inherit' }}>{displayedText}</span>
      </span>
    ),
    !(accumulate && phraseBreak) && caret
  );
};

export default TextType;

