"use client";

import { useState, useEffect } from 'react';

interface TypewriterProps {
  text: string;
  speed?: number;
  waitTime?: number;
}

export default function Typewriter({ text, speed = 150, waitTime = 2000 }: TypewriterProps) {
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const handleTyping = () => {
      if (!isDeleting) {
        if (index < text.length) {
          setDisplayText((prev) => prev + text.charAt(index));
          setIndex((prev) => prev + 1);
        } else {
          setTimeout(() => setIsDeleting(true), waitTime);
        }
      } else {
        if (index > 0) {
          setDisplayText((prev) => prev.slice(0, -1));
          setIndex((prev) => prev - 1);
        } else {
          setIsDeleting(false);
        }
      }
    };

    const timeout = setTimeout(handleTyping, isDeleting ? speed / 2 : speed);
    return () => clearTimeout(timeout);
  }, [displayText, isDeleting, index, text, speed, waitTime]);

  return (
    <span className="inline-block">
      {displayText}
      <span className="animate-pulse ml-1 inline-block w-[3px] h-[1em] bg-sky-400 align-middle"></span>
    </span>
  );
}