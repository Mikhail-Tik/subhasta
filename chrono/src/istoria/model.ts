// Каждая глава — самостоятельный короткий сюжет, номер совпадает с ФРП.
// Порядок верных ходов хранится здесь, на экране улики перемешиваются.
export type Exhibit = 'ship'|'scales'|'press'|'compass'|'crown'|'letter'|'engine'|'scope';
export type Mode = 'sequence'|'match'|'find';
export type Three<T> = readonly [T,T,T];
export type Story = {
  n:number;
  title:string;  // short, evocative scene name. 2–5 words
  at:string;     // place and/or period, not a fabricated precise day
  exhibit:Exhibit;
  intro:string;  // 1–2 short sentences. Concrete dilemma or scene. No fabricated quotes.
  mode:Mode;
  task:string;   // instruction for THREE actions
  // sequence: [reason for this step (label e.g. «Начало», «Поворот», «Итог»), event text to put in order, why it belongs here].
  // match: [a clue, matching term/actor, concise explanation of their connection].
  // find: [3 different clues/questions, object or evidence to choose among the three, explanation].
  moves:Three<readonly [string,string,string]>;
  hint:string;   // helpful when stuck, not just the answer
  end:string;    // causal inference / debunk a misconception
  discuss:string;// productive question for class
  ref:string;    // named source / section and edition or verified FRP pinpoint
  link?:number;  // meaningful thematic connection elsewhere in this course
  bridge?:string;// one line explaining that connection
};
