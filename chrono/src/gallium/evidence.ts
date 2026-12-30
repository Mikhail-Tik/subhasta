/** All balance readings are in milligrams after taring the suspension.
 * A reconstruction compatible with the reported values, not a transcription.
 * 1 mg / mm³ = 1 g / cm³. Water is taken at 1, air buoyancy neglected. */
export const trials = [
  { air:64, submerged:50.38, volume:13.62, source:'Т. 82, с. 1036–1037' },
  { air:580, submerged:482.27, volume:97.73, source:'Т. 83, с. 612–613' },
] as const;
export const forecast = 5.9;
export function density(air:number, submerged:number, water=1) {
  if(submerged>=air || air<=0 || water<=0)throw new RangeError('Проверьте разность показаний весов');
  return water*air/(air-submerged);
}
export const predictedReading=(air:number,rho:number)=>air-air/rho;
export const format=(x:number,digits=1)=>x.toFixed(digits).replace('.',',');
export const oxide = 'Ga₂O₃';
export const evidence=[
  {name:'Атомная масса', theory:'68', value:'69,723', note:'Современное значение', compare:'Близко, но не точно.'},
  {name:'Формула оксида', theory:'Э₂O₃', value:oxide, note:'Оксид галлия(III)', compare:'На два атома металла — три атома кислорода.'},
  {name:'Плавление', theory:'Легкоплавкий', value:'Около 30 °C', note:'Тает между пальцами', compare:'Для плавления хватает тепла руки.'},
  {name:'Плотность, г/см³', theory:format(forecast), value:format(density(trials[0].air,trials[0].submerged)), note:'Первая проба', compare:'Разница видна. Что показали весы?'},
];
