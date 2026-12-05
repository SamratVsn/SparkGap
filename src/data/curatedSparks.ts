import type { Spark, SparkCategory } from '../types';
import { SPARK_CATEGORIES } from '../types';
import { createId } from '../lib/utils';

interface CuratedIdea {
  title: string;
  summary: string;
  action: string;
}

type Bucket = 5 | 15 | 30 | 60;

const LIBRARY: Record<Bucket, Record<SparkCategory, CuratedIdea>> = {
  5: {
    Watch: {
      title: 'Watch a scene twice',
      summary: 'The second viewing is where you start noticing how it was made.',
      action:
        'Pick a three-minute scene you already love. Watch once for the story, then again only for the cuts, sound, and framing.',
    },
    Read: {
      title: 'Read one page aloud',
      summary: 'Your voice slows you down just enough to hear what the writing is doing.',
      action:
        'Open any book or long article. Read one page out loud, then mark the sentence you would keep.',
    },
    Build: {
      title: 'Sketch one screen from memory',
      summary: 'Recall is a design skill. Drawing from memory shows what actually stuck.',
      action:
        'Draw an interface you use every day without looking at it. Circle the first thing you forgot.',
    },
  },
  15: {
    Watch: {
      title: 'Let a short talk bend one assumption',
      summary: 'A good talk does not answer everything. It leaves you a better question.',
      action:
        'Find a 10–12 minute talk next to your field. Write down the one claim you would push back on.',
    },
    Read: {
      title: 'Read an essay with a pencil',
      summary: 'Reading for one sentence worth stealing turns scrolling into a conversation.',
      action:
        'Choose a ten-minute essay. Mark one idea you will use and one you disagree with.',
    },
    Build: {
      title: 'Make a one-screen concept',
      summary: 'Constraints are a feature. One screen forces the idea to get specific.',
      action:
        'Take a small problem you noticed today and sketch one screen that solves it. No polish.',
    },
  },
  30: {
    Watch: {
      title: 'Study a craft breakdown',
      summary: 'Watching someone work is a shortcut to the vocabulary of a craft.',
      action:
        'Watch a 20–25 minute breakdown of something you admire. Note three decisions you would copy.',
    },
    Read: {
      title: 'Follow one idea to its source',
      summary: 'The best rabbit holes end at an original source, not a summary of one.',
      action:
        'Read a 15-minute article, then open one reference it cites and read the first few pages.',
    },
    Build: {
      title: 'Ship a tiny experiment',
      summary: 'A small thing that exists beats a large thing that does not.',
      action:
        'Build the smallest working version of an idea you have been circling. Share it with one person.',
    },
  },
  60: {
    Watch: {
      title: 'Watch a film with one question',
      summary: 'A single question turns watching into research.',
      action:
        'Choose a 45–55 minute documentary or lecture. Hold one question in mind and jot notes as you watch.',
    },
    Read: {
      title: 'Read a chapter and argue with it',
      summary: 'Reading with a counterargument keeps you awake and makes the ideas yours.',
      action:
        'Read 30–40 pages. Write the author’s main claim, then one short paragraph against it.',
    },
    Build: {
      title: 'Take an idea end to end',
      summary: 'An hour is enough to feel the whole shape of a small project.',
      action:
        'Spend 45 minutes making a rough prototype: a page, a script, a sketch, or a small test.',
    },
  },
};

function closestBucket(minutes: number): Bucket {
  const buckets: Bucket[] = [5, 15, 30, 60];
  return (
    buckets.find((bucket) => bucket >= minutes) ??
    buckets[buckets.length - 1] ??
    60
  );
}

/** Handpicked suggestions used when Gemini is unavailable or not configured. */
export function curatedSparks(minutes: number): Spark[] {
  const bucket = closestBucket(minutes);
  return SPARK_CATEGORIES.map((category) => {
    const idea = LIBRARY[bucket][category];
    return {
      id: createId(),
      category,
      minutes: bucket,
      title: idea.title,
      summary: idea.summary,
      action: idea.action,
    };
  });
}
