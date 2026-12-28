/* made by tests/sees.test.ts (SEES=write): from each space, the spaces whose people are seen (H-47) */
export const SEES: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
 "erebuni-782bc": {
  "temple": ["court"]
 },
 "moscow-university-1755": {
  "square": ["hall"]
 },
 "tauride-duma-1906": {
  "zal": ["hory"],
  "hory": ["zal"]
 },
 "portsmouth-1905": {
  "corridor": ["hall"]
 },
 "zurich-1917": {
  "room": ["kitchen"],
  "kitchen": ["room"]
 },
 "sealed-train-1917": {
  "kupe": ["corridor", "platform"],
  "platform": ["corridor", "kupe"]
 },
 "pskov-1917": {
  "salon": ["dining", "tracks"],
  "dining": ["salon", "tracks"]
 },
 "finland-station-1917": {
  "tsar-room": ["square"],
  "platform": ["tsar-room"]
 },
 "vyborg-bread-1917": {
  "street": ["bakery"],
  "bakery": ["street"]
 },
 "tauride-february-1917": {
  "ekat": ["kabinet", "sovet"],
  "kabinet": ["ekat"]
 },
 "winter-palace-1917": {
  "stolovaya": ["karaul"],
  "phone": ["stolovaya"],
  "karaul": ["stolovaya"]
 },
 "constituent-1918": {
  "zal": ["hory"],
  "hory": ["zal"]
 },
 "brest-1918": {
  "hall": ["ante", "yard"],
  "ante": ["hall", "yard"],
  "yard": ["hall"]
 },
 "ipatiev-1918": {
  "zal": ["dining", "knyazhny", "prospekt", "lestnica"],
  "dining": ["knyazhny"],
  "knyazhny": ["dining"],
  "spalnya": ["knyazhny", "prospekt"],
  "paradnaya": ["sad", "prospekt", "lestnica"],
  "lestnica": ["sad"],
  "prihozhaya": ["zal", "prospekt", "lestnica", "komendantskaya"],
  "komendantskaya": ["sad", "prospekt"],
  "demidova": ["dining"]
 },
 "kyiv-988": {
  "tent": ["shore"]
 },
 "torzhok-1812": {
  "yard": ["room"],
  "room": ["yard"]
 },
 "pushkin-mikhailovskoe-1825": {
  "study": ["nanny"]
 },
 "yasnaya-polyana-1873": {
  "study": ["front"],
  "front": ["study"]
 },
 "kronstadt-1803": {
  "cabin": ["deck"]
 },
 "fili-1812": {
  "seni": ["izba", "street"]
 },
 "nikolskoe-1885": {
  "kamorka": ["kazarma"],
  "kazarma": ["kamorka"],
  "dvor": ["kazarma"],
  "lavka": ["dvor"]
 },
 "nikolskoe-1885-01-11": {
  "kazarma": ["kamorka"]
 },
 "mkht-1902": {
  "scena": ["zal", "tryum"],
  "zal": ["scena"],
  "tryum": ["scena"],
  "foyer": ["scena", "zal"],
  "komnata": ["scena"]
 },
 "cherry-orchard-1904": {
  "zal": ["scena", "foyer"],
  "scena": ["zal"],
  "ubornaya": ["scena"],
  "foyer": ["zal", "scena"]
 },
 "prechistenka-1919": {
  "ulitsa": ["obshchezhitie", "anfilada"],
  "obshchezhitie": ["anfilada", "deni"],
  "lestnitsa": ["obshchezhitie", "anfilada"],
  "anfilada": ["obshchezhitie"],
  "deni": ["obshchezhitie", "anfilada"]
 },
 "prechistenka-1919-06": {
  "ulitsa": ["obshchezhitie"],
  "obshchezhitie": ["anfilada"],
  "lestnitsa": ["obshchezhitie", "anfilada"],
  "anfilada": ["obshchezhitie", "deni"],
  "deni": ["obshchezhitie", "anfilada"]
 }
};
