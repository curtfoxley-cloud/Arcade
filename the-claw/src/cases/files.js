// Rules for the Incident Reports: which clues are in, and what filing pays. No drawing in here.
import { STATIONS } from '../data/stations.js';
const LAB = STATIONS.find(s => s.cases);
export const CASES = { ...LAB.cases, station: LAB.id };
export const foundIn = (store, f) => f.clues.map(c => store.count(c) > 0);
// The first time a report is filed, it pays, and the scene joins the collection.
export function fileReport(store, f) { if (store.count(f.id) || !foundIn(store, f).every(Boolean)) return 0; store.s.tickets += CASES.reward; store.collect(f.id); return CASES.reward; }
