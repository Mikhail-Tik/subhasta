import { FieldView as BaseView, type FieldViewOptions } from './view';
import type { GroundRoute } from '../data/eras';
import { buildCapitals, capitalFabric } from './capitals';
import { frost } from './capitals/winter';
import { buildRoutine } from './routine';
import { cityVisits, type CityVisit } from './cityVisit';

interface Options extends FieldViewOptions {
  eye?: GroundRoute['eye'];
  study?: boolean;
}

/** Cities add a street-level entry and layers to the ordinary field. The
 * renderer, director, tactics, input and clock remain the player's own. */
export class FieldView extends BaseView {
  private readonly visit: CityVisit;
  private decor?: ReturnType<typeof buildCapitals>;
  private streets?: ReturnType<typeof buildRoutine>;
  private thaw?: () => void;
  private elapsed = 0;
  private localMinute = 0;
  private retired = false;

  constructor(private readonly options: Options) {
    const manifest = { ...options.ground, files: { ...options.ground.files } };
    if (options.study) delete manifest.files.life;
    super({ ...options, ground: manifest });
    this.localMinute = options.minutes;
    this.visit = {
      focus: options.eye,
      prepare(plan) {
        this.masonry = plan.masonry;
        plan.masonry = capitalFabric(plan.masonry);
        if (options.study) plan.blazes = [];
        this.blazes = plan.blazes;
      },
    };
    cityVisits.set(manifest,this.visit);
  }

  /* D-64: the capital's houses and the streets' life are built before the field warms its programs (FieldView.load), so their
     shaders are made and linked with the rest and not on the first frame of a walk (some 80 ms on Moscow's ground) */
  protected override furnish() {
    if (this.retired) return;
    const { scene, relief, shared } = this.world;
    if (!relief) return;
    const { battle: { id }, study } = this.options;
    const light = shared ?? undefined;
    if (['moscow','petersburg','senate-1825','smolensk','paris-1812'].includes(id)) {
      this.decor = buildCapitals(scene,relief,id,this.visit.masonry,this.visit.manors,light,this.visit.blazes ?? []);
    }
    this.streets = buildRoutine(scene,relief,study && id === 'moscow' ? 'comparison' : id,light,this.visit.blazes ?? []);
  }

  override async load() {
    await super.load();
    if (this.retired || !this.world.relief) return;
    this.season();
    if (this.options.eye) this.returnToStreet();
  }

  /** The land follows the date: under snow, the river under ice and the trees bare on the days when snow lies there; as it was
   *  on the others. Nothing is built or thrown away — the same meshes, drawn in their winter. */
  private season(): void {
    if (!this.streets || this.decor?.winter || this.winter === !!this.thaw) return;
    if (this.winter) this.thaw = frost(this.world.scene);
    else { this.thaw?.(); this.thaw = undefined; }
    this.invalidateShadow();
  }

  // Once per frame, before either the shadow or the colour pass sees the street.
  protected override updateStreet(dt: number): void {
    this.elapsed += dt;
    const m = ((this.localMinute % 1440) + 1440) % 1440;
    if (this.decor?.update(this.elapsed, this.camera, m, this.localMinute)) this.invalidateShadow();
    this.streets?.update(this.elapsed, this.camera, m * 60, this.winter, this.localMinute);
  }

  override setMinutes(m: number) {
    this.localMinute = m;
    super.setMinutes(m);
    this.season();
  }

  private audible = false;
  sound(on: boolean) {
    this.audible = on;
    this.streets?.sound(on && !this.reading);
  }
  protected override onReading(on: boolean) { this.streets?.sound(this.audible && !on); }

  returnToStreet(view?: NonNullable<GroundRoute['views']>[number]) {
    const at = view ?? this.options.eye, relief = this.world.relief;
    if (!at || !relief) return;
    const { x, z, tilt, bearing } = at;
    const y = relief.heightAt(x,z) + 1.7, fov = view?.fov ?? 57;
    const b = bearing*Math.PI/180, t = tilt*Math.PI/180, d = 60*Math.cos(t);
    // Release the existing shot camera at the eye before handing back WASD.
    this.shoot({ x,y,z,lx:x+d*Math.sin(b),ly:y+60*Math.sin(t),lz:z-d*Math.cos(b),fov },true);
    this.lookFrom(x,z,bearing,tilt,1.7,fov);
    this.options.onPerspective?.('');
  }

  override dispose() {
    if (this.retired) return;
    this.retired = true;
    this.streets?.dispose();
    this.decor?.dispose();
    super.dispose();
  }
}
