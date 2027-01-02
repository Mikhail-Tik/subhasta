import { nodes, sources } from '../../briefs/fizika-faradej/setka.json';
import type { Thing, Chapter } from '../znat/thing';

export type Part = 'katushka'|'magnit'|'strelka';
type Note = Pick<Chapter,'title'|'text'> & { src?: string[] };
export function instrument(id: Part, kind: string, must: Thing['must'], notes: [Note,Note,Note]): Thing {
  const node=nodes.find(n=>n.id===id)!;
  return {id, name:node.name, kind, must, near:node.near,
    more:notes.map(({title,text,src=[]},i)=>{
      const edge=node.more[i];
      return {title,text,to:edge.to,src:[...new Set([...edge.src,...src])]};
    }),
    sources:{...sources,
      north:{name:'Дневник, § 132',url:'https://archive.org/details/faradaysdiarybei00fara/page/386/mode/2up'},
      measures:{name:'NIST · Дюймы и футы',url:'https://www.nist.gov/pml/owm/si-units-length'},
      lenz:{name:'OpenStax, § 13.2',url:'https://pressbooks.online.ucf.edu/osuniversityphysics2/chapter/lenzs-law/'},
      needles:{name:'Первая серия, § 87',url:sources.first39.url},
      life:{name:'Королевский институт · Фарадей',url:'https://www.rigb.org/explore-science/explore/person/michael-faraday-1791-1867'},
      power:{name:'OpenStax, § 13.6',url:'https://pressbooks.online.ucf.edu/osuniversityphysics2/chapter/electric-generators-and-back-emf/'},
    }
  };
}
