// Question sets built into the app, by course. This repo is public, so anyone can read these sets and their answers.
//
// GE5071 (Semester 2/2026): 14 games x 4 sections in ./ge5071/, copied from the course folder by scripts/sync-ge5071.sh
// (never edit the copies). Each title is the slide reference: "Wk 2 · 1A · Every Day or Right Now? · BS11"; the host
// screen builds its list (week → lesson → section) from the titles, so a renamed or moved game needs no change here.
//
// GE5072 (Semester 1/2026): one warm-up set per section (the title starts with the section code), so a class recording doesn't give
// later sections the answers. The host screen lists them in this order, with a heading wherever `group` changes.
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

const ge5072 = (json: unknown): QuestionSet => ({...parseSetJson(JSON.stringify(json)), course: 'GE5072'});

export const GE5072_SETS: {id: string; group: string; set: QuestionSet}[] = [
  {id: 'warmup-bs11', group: WARMUPS, set: ge5072(warmupBs11)},
  {id: 'warmup-ts66', group: WARMUPS, set: ge5072(warmupTs66)},
  {id: 'warmup-ca50', group: WARMUPS, set: ge5072(warmupCa50)},
  {id: 'warmup-ac21', group: WARMUPS, set: ge5072(warmupAc21)},
  {id: 'warmup-1-2026', group: WARMUPS, set: ge5072(warmupCa48Ec30)},
  {id: 'wk13-sentence-check', group: LESSONS, set: ge5072(wk13SentenceCheck)},
  {id: 'wk14-ts66', group: WK14, set: ge5072(wk14Ts66)},
  {id: 'wk14-ca50', group: WK14, set: ge5072(wk14Ca50)},
  {id: 'wk14-ac21', group: WK14, set: ge5072(wk14Ac21)},
  {id: 'wk14-verb-or-noun', group: WK14, set: ge5072(wk14VerbOrNoun)},
  {id: 'wk15-external-reading', group: REVIEW, set: ge5072(wk15ExternalReading)},
];

/** GE5071 sections in the order of the week, with their class day. */
export const GE5071_SECTIONS = [
  {code: 'BS11', day: 'Tue'},
  {code: 'TS57', day: 'Thu'},
  {code: 'BS15', day: 'Thu'},
  {code: 'TS61', day: 'Fri'},
];
/** BS11 has no class time for these: its students get a self-study file instead. */
const SELF_STUDY = ['CP', 'X1', 'X2'];

export type SectionGame = {id: string; code: string; week: number; set: QuestionSet; selfStudy: boolean};
/** One line of the host list: a game in one week, with the sections that play it that week. */
export type GameRow = {week: number; ref: string; name: string; questions: number; sections: SectionGame[]};

const files = import.meta.glob<unknown>('./ge5071/*.json', {eager: true, import: 'default'});

/** Every GE5071 game, one entry per section. */
export const GE5071_SETS: (SectionGame & {ref: string; name: string})[] = Object.values(files).map((json) => {
  const set = parseSetJson(JSON.stringify(json));
  const m = set.title.match(/^Wk (\d+) · (\w+) · (.+) · (\w+)$/);
  if (!m) throw new Error(`GE5071 set title is not "Wk 2 · 1A · Name · BS11": ${set.title}`);
  const [, week, ref, name, code] = m;
  return {id: `ge5071-${ref}-${code}`.toLowerCase(), code, week: Number(week), ref, name, set, selfStudy: code === 'BS11' && SELF_STUDY.includes(ref)};
});

// Reviews of the last unit come before the week's new lesson (R3, 4A); course-wide games come after it (4A, CP, 5A).
const ORDER = ['C0', '1A', '1C', 'R1', '2A', '2C', '3A', '3C', 'R3', '4A', 'CP', '5A', 'X1', 'X2'];

export const GE5071_ROWS: GameRow[] = [...new Set(GE5071_SETS.map((g) => `${g.week}|${g.ref}`))]
  .map((key) => {
    const sections = GE5071_SETS.filter((g) => `${g.week}|${g.ref}` === key);
    const {week, ref, name, set} = sections[0];
    return {week, ref, name, questions: set.questions.length, sections};
  })
  .sort((a, b) => a.week - b.week || ORDER.indexOf(a.ref) - ORDER.indexOf(b.ref));

/** Week in which a section plays a game (BS11 plays 4A and 5A in another week). */
export function weekOf(ref: string, code: string): number | undefined {
  return GE5071_SETS.find((g) => g.ref === ref && g.code === code)?.week;
}

export function builtInSet(id: string): QuestionSet | undefined {
  return (GE5071_SETS.find((s) => s.id === id) ?? GE5072_SETS.find((s) => s.id === id))?.set;
}
