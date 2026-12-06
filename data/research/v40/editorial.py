# The editor's decisions on the v40 research of the 1812 cartridge (read by tools/gen_depth_1812.py).
# DROP: records left out, with the reason.
# UNIFORM: a uniform plate where the words alone do not settle it. Every colour is one the source's own words name (quoted in the
# comment); a part whose colour the source does not name is 'unknown' and the plate leaves it uncoloured (hatched). Cut and headgear
# follow the source too; where a plate needs a convention the source does not give (the weapon of an arm), the comment says so.
# Publication years transcribed from the imprint or dated document in these citations.
# Leave an undated record blank. Titles also contain event dates, lifespans and museum accession dates.
PUBLICATION_YEARS = {
    'a-a-paramonova-a-l-aleksandr-b41100': 2023,
    'a-v-viskovatov-e1832d': 1900,
    'e-p-petrova-sostavitel-i-khr-fa03c4': 2015,
    'fondation-napol-on-napoleon-1460af': 2015,
    'fondation-napol-on-sost-ir-n-07180b': 2012,
    'glavnaya-kvartira-velikoi-ar-99a120': 1812,
    'glavnoe-arkhivnoe-upravlenie-d26fd6': 1962,
    'hamish-davey-wright-trad-e-p-b50b7b': 2012,
    'j-r-mie-beno-t-fondation-nap-446074': 2004,
    'jean-fran-ois-brun-fondation-fc6a8d': 2025,
    'jean-fran-ois-brun-universit-02c666': 2025,
    'jean-fran-ois-brun-universit-494143': 2025,
    'jean-fran-ois-brun-universit-d7494c': 2025,
    'jean-fran-ois-brun-universit-e0f030': 2025,
    'l-n-tolstoi-c728b8': 1940,
    'n-d-neelov-ekzemplyar-biblio-605d82': 1839,
    'n-v-aleksandrov-n-a-kosterev-876032': 2014,
    'paul-gani-re-fondation-napol-42b756': 1987,
    'russkii-biograficheskii-slov-2b0994': 1900,
    's-d-lunyashin-muzei-moskovsk-3b48c7': 2022,
    's-d-lunyashin-muzei-moskovsk-6bc361': 2022,
    'v-n-zemtsov-a-i-popov-e5740a': 2009,
    'v-v-koltsov-i-v-kramareva-so-94216d': 2011,
    'v-v-koltsov-i-v-kramareva-so-efe993': 2011,
}
DROP = {}
# A unit that has a column (a dated road) but no record of its own: named by its commander's command, as his dossier sources it.
# The Guard's road (ga-guard) is not stubbed: its places are where Napoleon's headquarters stood — that is his own route.
UNIT_STUBS = {
    'ga-3': {'name': '3-й армейский корпус', 'side': 'coalition', 'level': 'corps', 'person': 'ney', 'match': '3-й корпус'},
}
# The places of a battlefield set by reference values: the stem by which the phase that names the place is found.
FEATURE_STEMS = {'gorki': 'горк', 'semenovskoye': 'семенов', 'shevardino': 'шевардин', 'utitsa': 'утиц', 'kurgan-height': 'курган',
                 'shevardino-redoubt': 'шевардинск', 'fleches': 'флеш', 'kurgan-battery': 'курганн'}
B = '#26407a'      # «le bleu national», «bleu», «dominante bleue»
SC = '#c8262d'     # «écarlate»
R = '#b22b2b'      # «rouge»
G = '#2c5a3a'      # «vert», «verte»
W = '#ece7da'      # «blanc», «blanche»
U = 'unknown'
UNIFORM = {
    # «très proche de celui de 1793 par la couleur, le bleu national»; «le shako est adopté» (1806); belts «blanc pour les
    # buffleteries»; plume «de la couleur de la compagnie» — the companies' colours are not named; trousers «Цвет не назван».
    'fr-fusilier': {'body': 'coatee', 'headgear': 'shako', 'coat': B, 'facing': U, 'trousers': U, 'belts': W, 'headgearColour': U, 'plume': None},
    # «les couleurs blanche et bleue dominent»: a blue coat with white lapels; «Ses épaulettes rouges»; plume «grenadiers (rouge)»;
    # «bonnet (= dit ourson)» — the fur's colour is not named.
    'fr-guard-grenadier': {'body': 'lapelled-coat', 'headgear': 'bearskin', 'coat': B, 'lapels': W, 'facing': U, 'trousers': U, 'belts': U,
                           'headgearColour': U, 'plume': R, 'epaulettes': True, 'epaulettesColour': R},
    # «plumet de bonnet»: the bearskin; epaulettes and plume «rouge et vert»; the coat's colour is not named.
    'fr-guard-chasseur': {'body': 'coatee', 'headgear': 'bearskin', 'coat': U, 'facing': U, 'trousers': U, 'belts': U, 'headgearColour': U,
                          'plume': R + '/' + G, 'epaulettes': True, 'epaulettesColour': R + '/' + G},
    # 1812 is after 1810: «le port de la cuirasse et du casque»; «La feuille de laiton qui recouvre le plastron»; the coat after 1810
    # is not named («Цвет мундира после 1810 г. лист не называет»). The straight sword is the heavy horse's (a convention).
    'fr-carabinier': {'body': 'coatee', 'headgear': 'helmet-crest', 'coat': U, 'facing': U, 'lapels': None, 'trousers': U, 'belts': U,
                      'headgearColour': U, 'armour': 'cuirass-brass', 'weapon': 'sword'},
    # «la luxueuse tenue à la hussarde»: the dolman; «le colback en peau d'ours»; «Цвета не названы». The sabre is the light horse's.
    'fr-guard-chasseur-cheval': {'body': 'dolman', 'headgear': 'colpack', 'coat': U, 'facing': U, 'trousers': U, 'belts': U, 'headgearColour': U,
                                 'weapon': 'sabre', 'frogging': None, 'pelisse': None},
    # «la coupe polonaise ... avec une dominante bleue pour le 1er régiment»: blue, the Polish cut (the czapka is read from «polonaise»).
    'fr-guard-polish-lancer': {'body': 'coatee', 'headgear': 'czapka', 'coat': B, 'facing': U, 'trousers': U, 'belts': U, 'headgearColour': U, 'weapon': 'lance', 'plume': None},
    # «L'habit en drap de laine bleu « national »»; «Le haut collet renversé et les parements ... de couleur écarlate»; «les larges
    # revers» — their colour is not named; «brodé ... en argent doré» on collar, cuffs, shoulders; the headgear is not described.
    'fr-general-division': {'body': 'lapelled-coat', 'headgear': 'none', 'coat': B, 'collar': SC, 'cuffs': SC, 'lapels': U, 'facing': U, 'trousers': U,
                            'belts': U, 'metal': 'gold', 'epaulettes': True, 'weapon': 'sword'},
    # the coat «A l'origine, celle-ci était verte»; «épaulettes brodées d'or»; «Le « petit chapeau » en castor uni» — its colour is not
    # named in the record as read; the cockade «blanc, bleu, rouge».
    'fr-napoleon': {'body': 'coatee', 'headgear': 'bicorne', 'coat': G, 'facing': U, 'trousers': U, 'belts': U, 'headgearColour': U, 'metal': 'gold',
                    'epaulettes': True, 'weapon': 'none'},
    # the cuirass «2e modèle 1810»: sheet iron with «28 rivets en laiton»; nothing else of the dress is described.
    'fr-cuirassier': {'body': 'coatee', 'headgear': 'none', 'coat': U, 'facing': U, 'piping': None, 'trousers': U, 'belts': U, 'armour': 'cuirass-steel', 'weapon': 'sword'},
    # the officer's shako of the 114th, a museum object: its colour is not named; the rest of the dress is not described.
    'fr-line-officer': {'body': 'coatee', 'headgear': 'shako', 'coat': U, 'facing': U, 'trousers': U, 'belts': U, 'headgearColour': U, 'weapon': 'sword', 'plume': None},
}
