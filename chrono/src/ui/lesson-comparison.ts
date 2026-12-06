import type { Language } from '../core/lesson';
import fili from '../data/eras/1812/fili-comparison.json';
import './styles/lesson-comparison.css';

function link(text: string, url: string): HTMLAnchorElement {
  const a = document.createElement('a');
  a.className = 'cg-study-source';
  a.textContent = text;
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

/** The institutions host their own images. Every comparison and its source notes also work offline. */
export function filiComparison(lang: Language): HTMLElement {
  const en = lang === 'en';
  const section = document.createElement('section');
  section.className = 'cg-comparison';
  const title = document.createElement('h3');
  title.textContent = fili.title[lang];
  const prompt = document.createElement('p');
  prompt.textContent = fili.prompt[lang];
  const controls = document.createElement('div');
  controls.className = 'cg-comparison-views';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', en ? 'Which views to read' : 'Какие виды показать');
  const gallery = document.createElement('div');
  gallery.className = 'cg-comparison-cards';
  const cards = fili.views.map((v) => {
    const card = document.createElement('article');
    const heading = document.createElement('h4');
    heading.textContent = v.title[lang];
    const date = document.createElement('small');
    date.textContent = v.label[lang];
    const text = document.createElement('p');
    text.textContent = v.description[lang];
    const credit = document.createElement('p');
    credit.className = 'cg-comparison-credit';
    credit.textContent = v.caption[lang];
    card.append(date, heading, text, link(v.link[lang], v.url), credit);
    return card;
  });
  const modes = [en ? 'Both views' : 'Оба вида', ...fili.views.map((v) => v.label[lang])];
  const buttons = modes.map((label, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cg-study-button';
    b.textContent = label;
    b.setAttribute('aria-pressed', String(i === 0));
    b.addEventListener('click', () => {
      cards.forEach((card, j) => { card.hidden = i !== 0 && i !== j + 1; });
      buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(j === i)));
    });
    return b;
  });
  controls.append(...buttons);
  gallery.append(...cards);
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = en ? 'What can the two views establish?' : 'Что можно установить по двум видам?';
  const answer = document.createElement('p');
  answer.textContent = fili.answer[lang];
  const locator = document.createElement('p');
  locator.className = 'cg-comparison-credit';
  locator.append(link(en ? 'Museum press archive' : 'Пресс-архив музея', fili.press), document.createTextNode(' · ' + fili.photographLocator));
  const rights = document.createElement('p');
  rights.className = 'cg-comparison-credit';
  rights.append(document.createTextNode(en ? 'Images open at their institutions. ' : 'Изображения открываются на сайтах музеев. '),
    link(en ? 'Gallery image terms' : 'Условия галереи', fili.rights));
  details.append(summary, answer, link(en ? 'Museum history of the hut' : 'История избы в музее', fili.history), locator, rights);
  section.append(title, prompt, controls, gallery, details);
  return section;
}
