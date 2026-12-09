import type { Spark, SparkCategory } from '../types';
import { SPARK_CATEGORIES } from '../types';
import { sparkKey } from '../lib/utils';

interface CuratedIdea {
  category: SparkCategory;
  title: string;
  summary: string;
  action: string;
  minutes: number;
}

type Bucket = 5 | 15 | 30 | 60;

const LIBRARY: Record<Bucket, CuratedIdea[]> = {
  5: [
    {
      category: 'Watch',
      title: 'A scene, watched twice',
      summary: 'The second viewing is where the making starts to show.',
      action:
        'Pick a three-minute scene you already love. Watch once for the story, then again only for the cuts, sound, and framing.',
      minutes: 5,
    },
    {
      category: 'Read',
      title: 'One page, out loud',
      summary: 'Your voice slows you down just enough to hear what the writing is doing.',
      action:
        'Open any book or long article. Read one page out loud, then mark the sentence you would keep.',
      minutes: 5,
    },
    {
      category: 'Build',
      title: 'A screen from memory',
      summary: 'Recall is a design skill. Drawing from memory shows what actually stuck.',
      action:
        'Draw an interface you use every day without looking at it. Circle the first thing you forgot.',
      minutes: 5,
    },
    {
      category: 'Watch',
      title: 'Sixty seconds, frame by frame',
      summary: 'Slow motion turns a polished animation into a set of decisions.',
      action:
        'Scrub through a short animation or title sequence one frame at a time. Note the one moment where the motion surprised you.',
      minutes: 4,
    },
    {
      category: 'Read',
      title: 'A poem, twice',
      summary: 'First read for sound, second for meaning. The gap between them is the poem.',
      action:
        'Read a short poem twice. Change where you pause the second time and notice what the line starts to mean.',
      minutes: 4,
    },
    {
      category: 'Build',
      title: 'One label, rewritten',
      summary: 'Three alternatives make the original visible.',
      action:
        'Take a button you saw today. Rewrite its label three ways: plainer, warmer, and more precise. Keep the best.',
      minutes: 5,
    },
    {
      category: 'Watch',
      title: 'A city block in three minutes',
      summary: 'A camera walk is a free lesson in framing and attention.',
      action:
        'Find a three-minute POV walk. Watch once for the place, then pick three shots you would steal for your own work.',
      minutes: 5,
    },
    {
      category: 'Read',
      title: 'The first screen of an app you love',
      summary: 'Onboarding copy is a compressed argument about what a product believes.',
      action:
        'Open an app you use daily and read only its first screen. Write down the promise it makes in one sentence.',
      minutes: 5,
    },
    {
      category: 'Build',
      title: 'Five textures from your room',
      summary: 'A texture library starts with the things you already own.',
      action:
        'Photograph five surfaces within arm’s reach. Name each one with three adjectives you would use in a design brief.',
      minutes: 5,
    },
    {
      category: 'Watch',
      title: 'Opening titles, paused',
      summary: 'The first thirty seconds are a whole design brief.',
      action:
        'Watch the opening titles of a show you like, pausing on three frames. Pick the one you would put on a wall.',
      minutes: 5,
    },
    {
      category: 'Read',
      title: 'A paragraph, copied by hand',
      summary: 'Copying slows reading down to the speed of thought.',
      action:
        'Pick one paragraph you like and copy it by hand. Notice the sentence you almost skipped.',
      minutes: 5,
    },
    {
      category: 'Build',
      title: 'Three icons, redrawn',
      summary: 'Redrawing strips an icon down to its decisions.',
      action:
        'Redraw three app icons from memory on one page. Circle the one that still reads at thumbnail size.',
      minutes: 5,
    },
    {
      category: 'Watch',
      title: 'A ten-second loop, on repeat',
      summary: 'A perfect loop is a small machine for attention.',
      action:
        'Watch a ten-second looping animation three times. Name the frame where your eye rests.',
      minutes: 4,
    },
    {
      category: 'Read',
      title: 'One headline, five rewrites',
      summary: 'Headlines are compressed arguments.',
      action:
        'Take a headline you passed today and rewrite it five ways: shorter, clearer, warmer, stranger, and more honest.',
      minutes: 5,
    },
    {
      category: 'Build',
      title: 'A five-minute moodboard',
      summary: 'Five references force a point of view.',
      action:
        'Collect five images that share one feeling. Arrange them and give the set a three-word name.',
      minutes: 5,
    },
    {
      category: 'Watch',
      title: 'The first shot of a film',
      summary: 'A first shot tells you what kind of story you are in.',
      action:
        'Watch only the opening shot of a film you know. Guess the genre from framing alone, then check.',
      minutes: 4,
    },
    {
      category: 'Read',
      title: "A label in a language you don't know",
      summary: "Packaging is a crash course in another culture's priorities.",
      action:
        'Find one product label in a language you do not read. Guess what the product is from layout and color alone.',
      minutes: 5,
    },
    {
      category: 'Build',
      title: 'A sentence, tightened',
      summary: 'Editing is the cheapest design skill to practise.',
      action:
        'Take a sentence you wrote today and cut it by a third without losing the meaning.',
      minutes: 5,
    },
  ],
  15: [
    {
      category: 'Watch',
      title: 'A talk that bends one assumption',
      summary: 'A good talk does not answer everything. It leaves you a better question.',
      action:
        'Find a 10–12 minute talk next to your field. Write down the one claim you would push back on.',
      minutes: 13,
    },
    {
      category: 'Read',
      title: 'An essay, marked up',
      summary: 'Reading for one sentence worth stealing turns scrolling into a conversation.',
      action:
        'Choose a ten-minute essay. Mark one idea you will use and one you disagree with.',
      minutes: 15,
    },
    {
      category: 'Build',
      title: 'One screen, one problem',
      summary: 'Constraints are a feature. One screen forces the idea to get specific.',
      action:
        'Take a small problem you noticed today and sketch one screen that solves it. No polish.',
      minutes: 15,
    },
    {
      category: 'Watch',
      title: 'A designer critiques a familiar app',
      summary: 'Watching someone else’s eye move is faster than reading a rubric.',
      action:
        'Find a 12–15 minute critique of an app you know. Pause after each point and decide whether you agree.',
      minutes: 15,
    },
    {
      category: 'Read',
      title: 'The docs of a tool you already use',
      summary: 'Documentation often contains the feature you have been working around.',
      action:
        'Open the docs for a tool you use weekly. Read one section you have never touched and try the example once.',
      minutes: 12,
    },
    {
      category: 'Build',
      title: 'A hundred-word product note',
      summary: 'Writing the note first exposes whether the idea is actually clear.',
      action:
        'Describe a product idea you keep circling in exactly 100 words: who it is for, what it does, and why now.',
      minutes: 12,
    },
    {
      category: 'Watch',
      title: 'A one-take cooking video',
      summary: 'A single unbroken take is a lesson in sequencing under pressure.',
      action:
        'Watch a 10–12 minute one-take recipe. List the three moments where the cook had to plan ahead.',
      minutes: 12,
    },
    {
      category: 'Read',
      title: 'A letter from someone you admire',
      summary: 'Old letters are essays with a pulse.',
      action:
        'Find a short letter or interview excerpt from someone whose work you respect. Underline the sentence you would quote.',
      minutes: 10,
    },
    {
      category: 'Build',
      title: 'One transition, prototyped',
      summary: 'A transition is a small piece of choreography you can feel immediately.',
      action:
        'Take an interaction you like and rebuild its motion in code or a prototype tool. Reduce it to one easing curve.',
      minutes: 15,
    },
    {
      category: 'Watch',
      title: 'A skill demo, slowed down',
      summary: 'A ten-minute demonstration hides years of small corrections.',
      action:
        'Watch someone demonstrate a physical skill. Note the three adjustments they make without explaining.',
      minutes: 14,
    },
    {
      category: 'Read',
      title: 'A review that disagrees with you',
      summary: 'A fair negative review is a free second opinion.',
      action:
        'Find a thoughtful negative review of something you like. Write the one point you cannot dismiss.',
      minutes: 12,
    },
    {
      category: 'Build',
      title: 'Five questions for a real user',
      summary: 'Good questions are cheaper than assumptions.',
      action:
        'Write five short questions for someone who uses a product you are working on. Ask one person before the gap ends.',
      minutes: 15,
    },
    {
      category: 'Watch',
      title: 'A build log, sped up',
      summary: 'Compressed process videos reveal the order of decisions.',
      action:
        'Watch a 10–12 minute timelapse of someone making something. Pause at three points and guess what they will do next.',
      minutes: 12,
    },
    {
      category: 'Read',
      title: 'An interview, read for the questions',
      summary: 'The questions often teach more than the answers.',
      action:
        'Read a 10-minute interview in your field. Copy the two questions you would steal.',
      minutes: 12,
    },
    {
      category: 'Build',
      title: 'A before-and-after, recreated',
      summary: 'Rebuilding a small change shows why it worked.',
      action:
        'Pick a before-and-after image you like and recreate the change with your own content. Keep it rough.',
      minutes: 15,
    },
    {
      category: 'Watch',
      title: 'A short film with no dialogue',
      summary: 'Without words, every gesture has to carry the story.',
      action:
        'Watch an 8–12 minute dialogue-free short. Write the one moment where you forgot there were no words.',
      minutes: 12,
    },
    {
      category: 'Read',
      title: 'A manual for something analog',
      summary: 'Instructions are a design genre with no room for vanity.',
      action:
        'Read the manual for a household object. Find one sentence you would rewrite.',
      minutes: 10,
    },
    {
      category: 'Build',
      title: 'One rule, applied five times',
      summary: 'Constraints get interesting when repeated.',
      action:
        'Pick one small design rule and apply it to five things on your desk. Note where it breaks.',
      minutes: 15,
    },
  ],
  30: [
    {
      category: 'Watch',
      title: 'A craft, broken down',
      summary: 'Watching someone work is a shortcut to the vocabulary of a craft.',
      action:
        'Watch a 20–25 minute breakdown of something you admire. Note three decisions you would copy.',
      minutes: 25,
    },
    {
      category: 'Read',
      title: 'One idea, followed to its source',
      summary: 'The best rabbit holes end at an original source, not a summary of one.',
      action:
        'Read a 15-minute article, then open one reference it cites and read the first few pages.',
      minutes: 25,
    },
    {
      category: 'Build',
      title: 'A tiny experiment, shipped',
      summary: 'A small thing that exists beats a large thing that does not.',
      action:
        'Build the smallest working version of an idea you have been circling. Share it with one person.',
      minutes: 30,
    },
    {
      category: 'Watch',
      title: 'One talk, one stolen slide',
      summary: 'A single slide can carry a whole argument if you give it your attention.',
      action:
        'Watch a 25–30 minute talk. Copy the one slide that did the most work, then rebuild it with your own content.',
      minutes: 30,
    },
    {
      category: 'Read',
      title: 'A case study, end to end',
      summary: 'Case studies hide their best lessons in the constraints, not the screenshots.',
      action:
        'Read a design or engineering case study in full. Write down the constraint that shaped the final decision.',
      minutes: 25,
    },
    {
      category: 'Build',
      title: 'One component, rebuilt',
      summary: 'Rebuilding something small reveals the decisions the original hid.',
      action:
        'Pick a UI component you use often and rebuild it from scratch in 30 minutes. Compare it with the original at the end.',
      minutes: 30,
    },
    {
      category: 'Watch',
      title: 'A place, in a short documentary',
      summary: 'Twenty minutes in someone else’s landscape resets your sense of scale.',
      action:
        'Watch a short documentary about a place you have never been. Note one detail you would not have guessed.',
      minutes: 28,
    },
    {
      category: 'Read',
      title: 'A chapter outside your field',
      summary: 'Borrowing a frame from another discipline is cheaper than waiting for inspiration.',
      action:
        'Read one chapter from a field you know nothing about. Translate one idea into a question for your own work.',
      minutes: 30,
    },
    {
      category: 'Build',
      title: 'A one-page teardown',
      summary: 'A teardown is a product opinion with evidence attached.',
      action:
        'Choose a screen from an app you use. Write a one-page teardown: what it is trying to do, what works, and one fix.',
      minutes: 25,
    },
    {
      category: 'Watch',
      title: 'A director on one scene',
      summary: 'One scene, taken apart by its maker, is a masterclass in intent.',
      action:
        'Watch a 20–30 minute breakdown of a single scene. List the three choices you would not have noticed alone.',
      minutes: 25,
    },
    {
      category: 'Read',
      title: 'Two essays, one question',
      summary: 'Opposing pieces make the question sharper than either answer.',
      action:
        'Read two short essays that disagree about the same question. Write the sentence where they actually split.',
      minutes: 28,
    },
    {
      category: 'Build',
      title: 'A tiny tool for one task',
      summary: 'A tool with one job is finished faster than you think.',
      action:
        'Build a small tool that does one annoying task for you. Stop when it works once.',
      minutes: 30,
    },
    {
      category: 'Watch',
      title: 'A process video, with a timer',
      summary: 'Watching someone work against a clock shows what they skip.',
      action:
        'Watch a 25-minute build or design video. Note the first thing they decide not to do.',
      minutes: 25,
    },
    {
      category: 'Read',
      title: "A product's oldest surviving page",
      summary: 'Old interfaces show which ideas were load-bearing.',
      action:
        'Read an archived version of a product you use. List three things that have not changed.',
      minutes: 25,
    },
    {
      category: 'Build',
      title: 'A one-page visual argument',
      summary: 'Making the visual argument is different from having it.',
      action:
        'Turn an idea you believe into one diagram or sketch. Show it to someone and ask what is missing.',
      minutes: 30,
    },
    {
      category: 'Watch',
      title: 'A lecture from another field',
      summary: 'A foreign frame is easier to borrow when someone else explains it.',
      action:
        'Watch a 20–30 minute lecture outside your field. Write one question it raises for your own work.',
      minutes: 30,
    },
    {
      category: 'Read',
      title: 'A single chapter, annotated',
      summary: 'Writing in the margins turns reading into a conversation.',
      action:
        'Read a chapter and write three margin notes: one question, one objection, one thing to try.',
      minutes: 30,
    },
    {
      category: 'Build',
      title: 'A tiny audit of your own tools',
      summary: 'Your daily tools are a design you inherited.',
      action:
        'Spend 30 minutes listing the three tools you use most. For each, name one thing you would remove.',
      minutes: 25,
    },
  ],
  60: [
    {
      category: 'Watch',
      title: 'A film, with one question',
      summary: 'A single question turns watching into research.',
      action:
        'Choose a 45–55 minute documentary or lecture. Hold one question in mind and jot notes as you watch.',
      minutes: 55,
    },
    {
      category: 'Read',
      title: 'A chapter, argued with',
      summary: 'Reading with a counterargument keeps you awake and makes the ideas yours.',
      action:
        'Read 30–40 pages. Write the author’s main claim, then one short paragraph against it.',
      minutes: 55,
    },
    {
      category: 'Build',
      title: 'An idea, end to end',
      summary: 'An hour is enough to feel the whole shape of a small project.',
      action:
        'Spend 45 minutes making a rough prototype: a page, a script, a sketch, or a small test.',
      minutes: 60,
    },
    {
      category: 'Watch',
      title: 'A lecture, with notes',
      summary: 'Taking notes by hand forces the argument through your own words.',
      action:
        'Watch a 45–60 minute lecture. Take one page of notes, then close it and write the thesis from memory.',
      minutes: 60,
    },
    {
      category: 'Read',
      title: 'A long essay, in two passes',
      summary: 'The first pass is for the argument; the second is for the evidence.',
      action:
        'Read a long essay once without stopping. Then skim it again and mark the three claims that need more proof.',
      minutes: 50,
    },
    {
      category: 'Build',
      title: 'A solo design sprint',
      summary: 'A short sprint works best when the question is narrow enough to answer badly.',
      action:
        'Pick one small problem. Spend 10 minutes framing it, 25 minutes sketching solutions, and 10 minutes choosing one.',
      minutes: 45,
    },
    {
      category: 'Watch',
      title: 'A full build, start to finish',
      summary: 'Watching a whole build shows the unglamorous middle.',
      action:
        'Find a 45–55 minute build or making video. Note the three moments where the maker changed direction.',
      minutes: 50,
    },
    {
      category: 'Read',
      title: 'Release notes, read properly',
      summary: 'Release notes are a product’s diary, written for people in a hurry.',
      action:
        'Open the release notes for a tool you rely on. Read the last six months and list three changes that affect your workflow.',
      minutes: 45,
    },
    {
      category: 'Build',
      title: 'A field note, published',
      summary: 'Publishing a small observation makes you finish the thought.',
      action:
        'Write 300–500 words about something you noticed this week. Publish it anywhere, even unlisted, and send it to one person.',
      minutes: 50,
    },
    {
      category: 'Watch',
      title: 'Two short films, back to back',
      summary: 'A double bill lets you compare two voices in one sitting.',
      action:
        'Watch two 20–25 minute short films. Note the one decision that made each feel like its maker.',
      minutes: 55,
    },
    {
      category: 'Read',
      title: 'A short story, then the last page again',
      summary: 'The ending changes what the beginning was doing.',
      action:
        'Read a 30–40 minute short story. Then reread the final page and mark what now feels inevitable.',
      minutes: 50,
    },
    {
      category: 'Build',
      title: 'A rough guide for one person',
      summary: 'Writing for a specific person forces the useful details into view.',
      action:
        'Spend an hour writing a short how-to for one person you know. Give it to them with one caveat.',
      minutes: 55,
    },
    {
      category: 'Watch',
      title: 'A film, paused at the turn',
      summary: 'The midpoint is where a story decides what it is about.',
      action:
        'Watch the first half of a film. Pause at the midpoint and predict the ending in one sentence.',
      minutes: 50,
    },
    {
      category: 'Read',
      title: 'An essay, mapped',
      summary: 'Drawing an argument shows whether it holds.',
      action:
        'Read a long essay and map its claims as boxes and arrows. Find the one link that is doing too much work.',
      minutes: 50,
    },
    {
      category: 'Build',
      title: 'A one-hour critique of your own work',
      summary: 'Distance is easier to manufacture than inspiration.',
      action:
        'Pick something you made last month and critique it as if a stranger made it. Write three fixes.',
      minutes: 60,
    },
    {
      category: 'Watch',
      title: 'A lecture, followed by a counterargument',
      summary: 'Watching with opposition makes the ideas yours.',
      action:
        'Watch a 45-minute lecture and write three objections you would raise in the Q&A.',
      minutes: 50,
    },
    {
      category: 'Read',
      title: 'A chapter, read as a designer',
      summary: 'Reading for structure is different from reading for content.',
      action:
        'Read a chapter and note how it is built: headings, pacing, examples, repetition.',
      minutes: 45,
    },
    {
      category: 'Build',
      title: 'A small system, documented',
      summary: 'Writing the rules exposes the exceptions.',
      action:
        'Spend an hour documenting how you do one recurring task. Circle the step you would delete.',
      minutes: 55,
    },
  ],
};

function closestBucket(minutes: number): Bucket {
  const buckets: Bucket[] = [5, 15, 30, 60];
  return (
    buckets.find((bucket) => bucket >= minutes) ??
    buckets[buckets.length - 1] ??
    60
  );
}

function normalizeTitle(title: string): string {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    const current = copy[index];
    const other = copy[swap];
    if (current === undefined || other === undefined) continue;
    copy[index] = other;
    copy[swap] = current;
  }
  return copy;
}

interface CuratedOptions {
  /** Titles the person has already seen, so a new fallback set feels new. */
  excludeTitles?: string[];
}

/** Handpicked suggestions used when Gemini is unavailable or not configured. */
export function curatedSparks(minutes: number, options: CuratedOptions = {}): Spark[] {
  const bucket = closestBucket(minutes);
  const excluded = new Set((options.excludeTitles ?? []).map(normalizeTitle));

  const picked = SPARK_CATEGORIES.flatMap((category) => {
    const pool = shuffle(LIBRARY[bucket].filter((idea) => idea.category === category));
    const fresh = pool.filter((idea) => !excluded.has(normalizeTitle(idea.title)));
    const freshSet = new Set(fresh);
    const ordered = [...fresh, ...pool.filter((idea) => !freshSet.has(idea))];
    return ordered.slice(0, 3);
  });

  return picked.map((idea) => ({
    id: sparkKey(idea),
    category: idea.category,
    minutes: idea.minutes,
    title: idea.title,
    summary: idea.summary,
    action: idea.action,
  }));
}
