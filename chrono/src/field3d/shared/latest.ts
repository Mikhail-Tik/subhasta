/* field3d/shared/latest.ts — several requests for one seat: only the last one asked may take it.

   A scene after a painting, a place on the globe's canvas, a ground: each is opened by a request whose parts arrive later (a part
   of the page, a file). A second request made meanwhile — a double click on the same mark, another scene chosen at once — must
   win, and the first must find out when its parts arrive that it is no longer wanted, before it builds anything. `ask()` gives a
   ticket; `holds(ticket)` is true while no later ticket was given. No timers and no state beyond one number: the answer depends
   only on the order of the requests. */
export class Latest {
  private n = 0;
  /** A new request: its ticket. Every earlier ticket stops holding. */
  ask(): number { return ++this.n; }
  /** True while this ticket is the last one given. */
  holds(ticket: number): boolean { return ticket === this.n; }
  /** Nobody is wanted any more (the seat was closed): every ticket given so far stops holding. */
  cancel(): void { this.n++; }
}
