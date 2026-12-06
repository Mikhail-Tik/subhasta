import type { Language } from '../../../core/lesson';
import print from './incendie-de-moscou.webp?inline';
import './moscow-artwork.css';

// Paris Musées' CC0 scan of G.33727. Positions below are percentages of the complete, uncropped sheet.
const plateText = {
  en: {
    title: 'Moscow in a later French print', alt: 'Etching of people in the foreground beneath the burning skyline of Moscow, on a sheet with a printed title and a museum stamp.',
    labels: ['Full sheet', 'Skyline', 'People'],
    notes: ['The printed title and the museum stamp survive on the sheet. The catalogue dates the etching after 1812.', 'Smoke fills more of the image than the buildings. How does the artist direct your eye across the city?', 'Look at the small figures below the burning skyline. What can you see about them? Which details would you need to identify them?'],
    record: 'Museum record and original image',
  },
  ru: {
    title: 'Москва на французской гравюре', alt: 'Люди на переднем плане и горящий силуэт Москвы. Под изображением видны печатное название и музейный штамп.',
    labels: ['Весь лист', 'Панорама', 'Люди'],
    notes: ['На листе сохранились печатное название и музейный штамп. По каталогу офорт создан после 1812 года.', 'Дым занимает больше места, чем здания. Как художник направляет взгляд зрителя?', 'Рассмотрите маленькие фигуры на фоне горящего города. Что можно увидеть? Какие подробности понадобились бы, чтобы установить, кто эти люди?'],
    record: 'Музейная карточка и оригинал',
  },
};

export function moscowArtwork(lang: Language): HTMLElement {
  const text = plateText[lang];
  const section = document.createElement('section');
  section.className = 'cg-study-art';
  const heading = document.createElement('h3');
  heading.textContent = text.title;
  const view = document.createElement('div');
  view.className = 'cg-print-window';
  const image = document.createElement('img');
  image.src = print;
  image.alt = text.alt;
  image.width = 1450;
  image.height = 962;
  view.append(image);
  const controls = document.createElement('div');
  controls.className = 'cg-print-controls';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', text.title);
  const note = document.createElement('p');
  note.setAttribute('aria-live', 'polite');
  const select = (index: number): void => {
    view.dataset.detail = String(index);
    note.textContent = text.notes[index]!;
    Array.from(controls.children).forEach((child, i) => child.setAttribute('aria-pressed', String(i === index)));
  };
  text.labels.forEach((label, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => select(i));
    controls.append(button);
  });
  select(0);
  const credit = document.createElement('small');
  credit.textContent = 'Louis-François Couché · Incendie de Moscou · G.33727 · CC0 Paris Musées / Musée Carnavalet';
  const record = document.createElement('a');
  record.href = 'https://www.parismuseescollections.paris.fr/en/node/366841';
  record.rel = 'noopener noreferrer';
  record.target = '_blank';
  record.textContent = text.record;
  section.append(heading, view, controls, note, credit, record);
  return section;
}
