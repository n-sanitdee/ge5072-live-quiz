// Question sets built into the app. This repo is public, so anyone can read these sets and their answers.
// One warm-up set per section (the title starts with the section code), so a class recording doesn't give
// later sections the answers. The lesson sets come after the warm-ups, so the default (the first set, BS11)
// stays the same. The host screen lists them in this order, with a heading wherever `group` changes.
import {parseSetJson} from '../game/sets.ts';
import type {QuestionSet} from '../game/types.ts';
import warmupCa48Ec30 from './warmup-1-2026.json';
import warmupBs11 from './warmup-bs11.json';
import warmupTs66 from './warmup-ts66.json';
import warmupCa50 from './warmup-ca50.json';
import warmupAc21 from './warmup-ac21.json';
import wk13SentenceCheck from './lesson-wk13-sentence-check.json';
import wk14VerbOrNoun from './lesson-wk14-verb-or-noun.json';
import wk14Ts66 from './lesson-wk14-ts66.json';
import wk14Ca50 from './lesson-wk14-ca50.json';
import wk14Ac21 from './lesson-wk14-ac21.json';
import wk15ExternalReading from './lesson-wk15-external-reading.json';

const WARMUPS = 'Week 12 · Pop Quiz warm-ups (pick your section)';
const LESSONS = 'Week 13 · Final Project lesson';
// 11 Nov: the shared Wk14 set's answers were passed between sections, so each later section has its own.
const WK14 = 'Week 14 · Describing Trends (pick your section)';
const REVIEW = 'Week 15 · Final exam review';

export const BUILT_IN_SETS: {id: string; group: string; set: QuestionSet}[] = [
  {id: 'warmup-bs11', group: WARMUPS, set: parseSetJson(JSON.stringify(warmupBs11))},
  {id: 'warmup-ts66', group: WARMUPS, set: parseSetJson(JSON.stringify(warmupTs66))},
  {id: 'warmup-ca50', group: WARMUPS, set: parseSetJson(JSON.stringify(warmupCa50))},
  {id: 'warmup-ac21', group: WARMUPS, set: parseSetJson(JSON.stringify(warmupAc21))},
  {id: 'warmup-1-2026', group: WARMUPS, set: parseSetJson(JSON.stringify(warmupCa48Ec30))},
  {id: 'wk13-sentence-check', group: LESSONS, set: parseSetJson(JSON.stringify(wk13SentenceCheck))},
  {id: 'wk14-ts66', group: WK14, set: parseSetJson(JSON.stringify(wk14Ts66))},
  {id: 'wk14-ca50', group: WK14, set: parseSetJson(JSON.stringify(wk14Ca50))},
  {id: 'wk14-ac21', group: WK14, set: parseSetJson(JSON.stringify(wk14Ac21))},
  {id: 'wk14-verb-or-noun', group: WK14, set: parseSetJson(JSON.stringify(wk14VerbOrNoun))},
  {id: 'wk15-external-reading', group: REVIEW, set: parseSetJson(JSON.stringify(wk15ExternalReading))},
];
