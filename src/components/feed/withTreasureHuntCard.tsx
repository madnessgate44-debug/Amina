import React from 'react';
import type { Reel } from '../../types/reel';
import { TreasureHuntCard } from './TreasureHuntCard';

export interface WithTreasureHuntCardOptions {
  title: (reel: Reel) => string;
  onFound?: (reel: Reel) => void;
}

export function withTreasureHuntCard<P extends { reel: Reel }>(
  Inner: React.ComponentType<P>,
  opts: WithTreasureHuntCardOptions,
): React.ComponentType<P> {
  const WrappedWithTreasureHuntCard = (props: P) => {
    const { reel } = props;

    if (reel.kind === 'treasure_hunt' && reel.hunt) {
      const { hunt } = reel;

      return (
        <TreasureHuntCard
          title={opts.title(reel)}
          instruction={hunt.instruction}
          bookLabel={hunt.bookLabel}
          page={hunt.page}
          doneLabel={hunt.doneLabel}
          hintLabel={hunt.hintLabel}
          hintText={hunt.hint}
          pageLabel={hunt.pageLabel}
          rtl={reel.language === 'ar'}
          onFound={() => {
            opts.onFound?.(reel);
          }}
        />
      );
    }

    return <Inner {...props} />;
  };

  const innerName = Inner.displayName || Inner.name || 'Component';
  WrappedWithTreasureHuntCard.displayName = `withTreasureHuntCard(${innerName})`;

  return WrappedWithTreasureHuntCard;
}
