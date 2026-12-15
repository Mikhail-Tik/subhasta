// Editorial walks have durable slugs. A user route resolves only public venue IDs.
// A prompt can be played outside, even when a gallery is closed.
/** @type {OnViewLens[]} */
const OV_LENSES=[
  {lensId:'art',name:['Искусство','Art'],prompts:[
    ['Выберите на фасаде цвет величиной с ладонь. Пусть друг найдёт его по одному описанию.','Pick a palm-sized patch of colour on the façade. Can a friend locate it from your description alone?'],
    ['Сложите пальцы в рамку. Какой фрагмент улицы вы оставите за краем кадра? Поменяйтесь местами.','Frame the street with your hands. What will you leave outside the picture? Swap places.'],
    ['Сверьте афишу со страницей площадки. Назовите деталь, которая отличает выставку от постоянного собрания.','Compare a poster with the venue page. Find one detail that distinguishes an exhibition from the collection.']]},
  {lensId:'books',name:['Литература','Literature'],prompts:[
    ['Найдите на улице слово, которое звучит как заглавие рассказа. Прочтите его вслух.','Read out a word on the street that sounds like the title of a story.'],
    ['Один ведёт рассказ от лица здания, второй — прохожего. В чём расходятся версии?','One of you speaks as the building, the other as a passer-by. Where do the accounts diverge?'],
    ['Опишите последнюю остановку в шести словах. Друзья должны узнать место без адреса.','Describe the last stop in six words. Can your friends recognise it without an address?']]},
  {lensId:'history',name:['Архитектура и история','Architecture & history'],prompts:[
    ['Найдите след переделки на фасаде. Отделите наблюдение от догадки о дате.','Find a sign of alteration on a façade. Separate what you see from your guess about its date.'],
    ['Сравните ритм окон у двух зданий. В каком месте симметрия нарушена?','Compare the rhythm of windows on two buildings. Where does symmetry break?'],
    ['Сверьте табличку с сайтом площадки. Какие даты относятся к зданию, а какие к учреждению?','Compare a plaque with the venue website. Which dates describe the building and which the institution?']]},
  {lensId:'hidden',name:['Нишевые места','Hidden places'],prompts:[
    ['Найдите знак входа, который легко пропустить. Опишите его тому, кто идёт позади.','Spot an easily missed entrance sign. Describe it to the person behind you.'],
    ['На минуту остановитесь. Сколько звуков здесь нельзя услышать на первой остановке?','Pause for a minute. How many sounds were missing at the first stop?'],
    ['Сравните вывеску с адресом на сайте. Что нужно добавить к приглашению, чтобы друг нашёл вход?','Compare the sign with the official address. Which clue would help a friend find the door?']]}
];
/** @type {OnViewRoute[]} */
const OV_WALKS=[
  {routeId:'volkhonka',title:['С Волхонки на Болотную','From Volkhonka to Bolotnaya'],lensId:'art',stops:['msk-pushkin-museum','msk-pushkin-gallery','msk-ges-2']},
  {routeId:'palace-square',title:['Вокруг Дворцовой','Around Palace Square'],lensId:'history',stops:['spb-hermitage-winter-palace','spb-hermitage-general-staff','spb-manege']},
  {routeId:'krymsky',title:['Два берега парка','Along Krymsky Val'],lensId:'hidden',stops:['msk-tretyakov-krymsky','msk-garage']},
  {routeId:'ink',title:['Город между строк','Between the lines'],lensId:'books',stops:['spb-rusmuseum-benois','spb-rusmuseum-mikhailovsky','spb-rusmuseum-marble']}
];
