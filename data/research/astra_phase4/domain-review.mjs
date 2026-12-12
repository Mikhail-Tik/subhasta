/* Freeze the proposed list for human review. Does not change the host application.
 * Chrono strips www and trusts suffixes. Record that broader effect explicitly. */
import { readFile, writeFile } from 'node:fs/promises';
import { judgeHost } from '../../../chrono/src/core/whitelist.ts';
import { modules } from './atlas.mjs';
import assert from 'node:assert/strict';
const here=new URL('.',import.meta.url);
const read=p=>readFile(new URL(p,here),'utf8');
const scopes={
  collections:`artmuseumtomsk.ru buffspb.ru gardnermuseum.org maisondebalzac.paris.fr meloman.ru
    museothyssen.org nhm.ac.uk smb.museum wrhs.org legiondhonneur.fr albertina.at archive.artic.edu archive.tate.org.uk arseniev.org artic.edu
    artkatalog.radmuseumart.ru belvedere.at bogi.permartmuseum.ru borodino.ru clevelandart.org
    collection.ethnomuseum.ru collections.mfa.org collections.musee-rodin.fr ethnomuseum.ru
    getty.edu library.mxat.ru mdig.fr mfa.org museummhat.ru museumperm.ru ngiamz.ru
    old.museumperm.ru old2.arseniev.org permartmuseum.ru radmuseumart.ru rijksmuseum.nl
    rtgmii.museum.tatar.ru sammlung.belvedere.at sammlungenonline.albertina.at saratovmer.ru
    servicios.museodelprado.es sibmincult.ru tatmuseum.ru uole-museum.ru vam.ac.uk
    vangoghmuseum.nl wallacecollection.org wallacelive.wallacecollection.org yarkremlin.ru nga.gov
    alexandrinsky.ru ar.culture.ru archive.bolshoi.ru artmus.ru boldinomuzey.ru carnavalet.paris.fr
  chekhovmuseum.com collection.alexandrinsky.ru collections.louvre.fr curiotheque.musee.curie.fr
  dickensmuseum.com en.chateauversailles.fr fondpotanin.ru gmgs.ru lavrus.tretyakov.ru
  lermontovdomik.ru maisonsvictorhugo.paris.fr md.spb.ru muma-lehavre.fr musee.curie.fr
  music-museum.ru mxat.ru my.tretyakov.ru nelson-atkins.org newsteadabbey.org.uk
  parismuseescollections.paris.fr pop.culture.gouv.fr presse.louvre.fr production-gcp.moma.org
  sammlung.wienmuseum.at sevmuseum.ru spasskoye-lutovinovo.ru stage.mxat.ru surikov.kkkm.ru
  tchaikovsky.house theatremuseum.ru tolstoymuseum.ru tomskmuseum.ru abramtsevo.net arts-et-metiers.net
  artsacademy.ru britishmuseum.org collections.dickensmuseum.com dhm.de domgogolya.ru institut-lumiere.org
  mariinsky.ru marmottan.fr metmuseum.org moma.org musee-orsay.fr musee-rodin.fr museumpushkin.ru
  nationalgallery.org.uk philharmonia.spb.ru pushkinland.ru rustelecom-museum.ru
  wienmuseum.at ypmuseum.ru artmuseumnn.ru museeduluxembourg.fr yarartmuseum.ru i-z-o.art tarhany.ru mahj.org
  museum.tretyakov.ru sculptures-polychromes.musee-orsay.fr smolensk-museum.ru pushkinmuseum.ru old.pushkinmuseum.ru`,
  records:`archives-lyon.fr webapps1.chicago.gov expositions.bnf.fr multimedia-ext.bnf.fr fgurgia.ru pbio.akademia.mil.pl spl.cde.state.co.us tile.loc.gov denkmaldatenbank.berlin.de historicengland.org.uk npgallery.nps.gov spbcult.ru ccfr.bnf.fr archives.gov.ru expositions.nlr.ru gis.spbiiran.ru media.unesco.org nlr.ru
  whc.unesco.org archivinformationssystem.at assemblee-nationale.fr bnf.fr bundestag.de camera.it
  gazzettaufficiale.it loc.gov parlament.gv.at senato.it smolensklib.ru archives-rennes.fr api.parliament.uk hansard.parliament.uk
  statearchive.ru catalogue.bnf.fr cdn.nationalarchives.gov.uk`,
  research:`pdn-patrimonia.unicaen.fr academie-agriculture.fr artculturestudies.sias.ru grimh.org journal-gosniir.ru
    journals.openedition.org media.kpfu.ru nasledie-iljina.srcc.msu.ru nv.mosconsv.ru
    open.ac.uk orientalstudies.ru pureportal.spbu.ru uz.gnesin-academy.ru peterloo1819.co.uk librarycollections.law.umn.edu digitalhistory.uh.edu feb-web.ru niph.go.jp chicagohistoryresources.org academiarah.ru eurasia-art.ru pan-art-journal.ru roerich.spb.ru cnb.uran.ru conf-ntores.etu.ru darwin-online.org.uk em.lpem.espci.fr ex.spbu.ru
  geoportal.rgo.ru inslav.ru jour.vsu.ru kpfu.ru libweb.kpfu.ru md.rgo.ru old-imli.imli.ru
  philolog.petrsu.ru publishing.spbu.ru pure.spbu.ru radium.net.espci.fr rgo.ru academie-sciences.fr
  academiedesbeauxarts.fr conservatory.ru darwinproject.ac.uk letopis.msu.ru pasteur.fr rigb.org
  sechenov.ru ucl.ac.uk litnasledstvo.imli.ru germanhistorydocs.org persee.fr`,
  exams:`doc.fipi.ru fipi.ru fioco.ru`,
  context:`centralparknyc.org grandlyon.com bromley.gov.uk gov.spb.ru nyc.gov visitguernsey.com aius.tatarstan.ru defensa.gob.es nps.gov english-heritage.org.uk suezcanal.gov.eg royal.uk culture.ru mos.ru frankfurt.de
  economie.gouv.fr justice.gouv.fr garesetconnexions.sncf nn-gov.ru`,
  geography:`yandex.com yandex.tj geonames.org gazetteer.org.uk openstreetmap.org info.roma.it
  cirkwi.com runcity.org tourister.ru mapcarta.com komandirovka.ru autotravel.ru urbanplaces.su
  moy-region.ru pskov.bebeshka.info`,
  mirror:`cyberleninka.ru exponat-online.ru users.df.uba.ar vladimirkabo.com gutnoff.ru kclonewolf.com oldcancer.narod.ru bibliotheque-anarchiste.com militera.lib.ru affaire-dreyfus.com hurlus.fr chehov-lit.ru centremultimedia.be commons.hayazg.info ru.djvu.online imwerden.de djvu.online argun5.educhr.ru vpr-ege.ru s15.stc.all.kpcdn.net consultant.ru`,
};
const groups=new Map();
for(const [group,hosts] of Object.entries(scopes))
  for(const host of hosts.toLowerCase().split(/\s+/))groups.set(host,group);
const fields=(await read('review-links.tsv')).trimEnd().split('\n').slice(1).map(line=>line.split('\t'));
const access=new Map(fields.map(([,s,url])=>[url,s]));
const table=new Map();
for(const stem of modules){
  const pack=JSON.parse(await read(stem+'.json'));
  for(const s of pack.sources){
    const host=new URL(s.url).hostname, verdict=judgeHost(s.url);
    assert.notEqual(verdict,'banned',s.id);
    assert.ok(access.has(s.url),'URL pending editorial review '+s.id);
    const suffix=host.replace(/^www\./,'');
    const group=groups.get(suffix)??'review';
    const row=table.get(host)??{host,suffix,verdict,group,ids:[],access:{}};
    row.ids.push(s.id);
    const status=access.get(s.url);
    row.access[status]=(row.access[status]??0)+1;
    table.set(host,row);
  }
}
const hosts=[...table.values()].sort((a,b)=>a.host<b.host?-1:a.host>b.host?1:0);
const proposed=new Set(), totals={};
for(const h of hosts){
  h.action=h.verdict==='trusted'?'existing':
    h.group==='geography'?'map-only':
    ['mirror','review'].includes(h.group)||!h.access.opened?'manual':'candidate';
  totals[h.action]=(totals[h.action]??0)+1;
  if(h.action==='candidate')proposed.add(h.suffix);
}
const report={version:'1.0',policy:'Advisory only. Each proposed suffix also admits subdomains. Check ownership and permitted scope before approval.',totals,proposedSuffixes:[...proposed].sort(),hosts};
const out=JSON.stringify(report,null,2)+'\n';
if(process.argv.includes('--write'))await writeFile(new URL('whitelist_candidates.json',here),out);
else assert.equal(await read('whitelist_candidates.json')===out,true,'Stale domain report');
console.log('Source hosts',hosts.length,totals,'distinct proposed suffixes',proposed.size);
