import { view } from './view';
import './scene.css';

export async function faraday(host: HTMLElement) {
  const root=document.createElement('section');
  root.className='faraday';
  root.setAttribute('aria-label','Разбуди стрелку');
  host.replaceChildren(root);
  const controller=new AbortController();
  addEventListener('pagehide',e=>{ if(!e.persisted) controller.abort(); },{once:true});
  await view(root,controller.signal);
}
