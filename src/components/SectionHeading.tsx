import { Fragment } from 'react';
import type { CSSProperties } from 'react';

interface SectionHeadingProps {
  text: string;
}

export function SectionHeading({ text }: SectionHeadingProps) {
  const words = text.split(' ');

  return (
    <h2>
      {words.map((word, index) => (
        <Fragment key={`${word}-${index}`}>
          <span className="w">
            <b style={{ '--d': `${index * 90}ms` } as CSSProperties}>{word}</b>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </h2>
  );
}
