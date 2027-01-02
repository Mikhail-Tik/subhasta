import { stage } from './stage';
import './salt.css';

export async function salt(host:HTMLElement) {
  const root=document.createElement('section');
  root.className='salt';
  root.innerHTML=`<header>Реконструкция опыта</header>
    <footer>Дома не повторяй: этот опыт делает учитель под вытяжкой</footer>`;
  host.append(root);
  const events=new AbortController();
  host.addEventListener('release', () => events.abort(), {once:true});
  const capture = new URLSearchParams(location.search).has('capture');
  await stage(root, events.signal, capture ? 1 : 0);
  root.dataset.ready='true';
}
