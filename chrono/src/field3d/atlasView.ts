import { FieldView as BaseView, type FieldViewOptions } from './view';
import type { GroundRoute } from '../data/eras';
import { buildCapitals, capitalFabric } from './capitals';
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
  private detach?: () => void;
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
      },
    };
    cityVisits.set(manifest,this.visit);
  }

  override async load() {
    await super.load();
    if (this.retired) return;
    const { scene, relief, shared, camera } = this.world;
    if (!relief) return;
    const { battle: { id }, study, eye } = this.options;
    const light = shared ?? undefined;
    if (['moscow','petersburg','senate-1825'].includes(id)) {
      this.decor = buildCapitals(scene,relief,id,this.visit.masonry,this.visit.manors,light);
    }
    this.streets = buildRoutine(scene,relief,study && id === 'moscow' ? 'comparison' : id,light);
    if (eye) this.returnToStreet();
    const before = scene.onBeforeRender;
    let last = performance.now();
    // Animate once per scene frame even when the campaign clock is stopped.
    scene.onBeforeRender = (...args) => {
      before.call(scene,...args);
      if (args[2] !== camera) return;
      const t = performance.now();
      this.elapsed += Math.min(.1,(t-last)/1000);
      last = t;
      const m = ((this.localMinute % 1440) + 1440) % 1440;
      this.decor?.update(this.elapsed,camera,m);
      this.streets?.update(this.elapsed,camera,m*60);
    };
    this.detach = () => { scene.onBeforeRender = before; };
  }

  override setMinutes(m: number) {
    this.localMinute = m;
    super.setMinutes(m);
  }

  sound(on: boolean) { this.streets?.sound(on); }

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
    this.retired = true;
    this.detach?.();
    this.streets?.dispose();
    this.decor?.dispose();
    super.dispose();
  }
}
