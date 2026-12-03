import Link from 'next/link';
import {notFound} from 'next/navigation';
import {hiringCopies,hiringFaqSchema} from '@/lib/hiring-copy';
import {pageMetadata} from '@/lib/seo';
import {Breadcrumbs,ServiceSchema,JsonLd} from '@/components/seo';
import HiringBrief from '@/components/hiring-brief';
import { ReactTeamHero } from '@/components/react-team-hero';
import ReactEstimator from '@/components/react-estimator';
import HiringScrollDriver from './HiringScrollDriver';
import './hiring.css';
export const dynamicParams=false;
export function generateStaticParams(){return hiringCopies.map(p=>({service:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{service:string}>}){const {service}=await params;if(!hiringCopies.some(p=>p.slug===service))notFound();return pageMetadata(`/${service}/`);}
export default async function Page({params}:{params:Promise<{service:string}>}){
 const {service}=await params;const p=hiringCopies.find(page=>page.slug===service);if(!p)notFound();
 const isReact = service === 'hire-react-developers';
 return <main id="main" className="hiring-page">
  <ServiceSchema name={`Hire a ${p.name} developer`} description={p.description} path={`/${p.slug}/`}/><JsonLd data={hiringFaqSchema(p)}/>
  {!isReact && <HiringScrollDriver />}
  {isReact ? <ReactTeamHero/> : (<section className="hiring-hero hs-animate" id="hiring-hero">
   <Breadcrumbs items={[{name:'Hire developers',path:'/hire-developers/'},{name:`Hire a ${p.name} developer`,path:`/${p.slug}/`}]}/>
   <h1>{p.h1}</h1><p className="intro-description">{p.intro}</p>
   <div className="brief-actions"><a className="button" href="#hiring-enquiry">Prepare hiring brief ↗</a><a className="button light" href="#pricing">Compare hiring models ↓</a></div>
   <dl className="hiring-glance hs-stagger hs-animate">{p.glance.map(([term,value])=><div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
  </section>) }
  {p.sections.filter(section => !isReact || section.id !== 'pricing').map(section=><section className={`section hiring-section hiring-${section.id} hs-animate`} id={section.id} key={section.id}>
   <h2 className="hs-animate">{section.heading}</h2><p className="section-answer hs-animate">{section.answer}</p>
   <div className={`hiring-blocks hs-stagger hs-animate`}>{section.blocks.map((block,index)=><div className="hiring-block" key={block.heading??index}>{block.heading&&<h3>{block.heading}</h3>}{block.paragraphs?.map((text,i)=><p key={i}>{text}</p>)}{block.items&&<ul>{block.items.map(item=><li key={item}>{item}</li>)}</ul>}</div>)}</div>
   {isReact && section.id === 'answer' && <ReactEstimator/>}
   {section.table&&<div className="table-scroll hs-animate" tabIndex={0} role="region" aria-label="Hiring arrangement comparison"><table><caption>Compare the proposed hiring arrangements</caption><thead><tr>{section.table.headers.map(h=><th scope="col" key={h}>{h}</th>)}</tr></thead><tbody>{section.table.rows.map(row=><tr key={row[0]}>{row.map((cell,i)=>i===0?<th scope="row" key={i}>{cell}</th>:<td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>}
   {section.id==='fit'&&<nav aria-label="Alternative developer roles" className="hiring-related hs-animate">{p.related.map(link=><Link href={link.path} key={link.path}>{link.label} ↗</Link>)}</nav>}
  </section>)}
  <section className="section hiring-section hiring-faq hs-animate" id="faq"><h2 className="hs-animate">What else should you know before hiring a {p.name} developer?</h2><p className="section-answer hs-animate">Use these answers to clarify the {p.name} responsibilities and the proposal terms still to confirm.</p>{p.faq.map(f=><details key={f.question} className="hiring-faq"><summary><h3>{f.question}</h3></summary><p>{f.answer}</p></details>)}</section>
  <section className="section hiring-section hiring-enquiry hs-animate" id="hiring-enquiry"><h2 className="hs-animate">Prepare your {p.name} hiring brief</h2><p className="hs-animate">Describe the work, choose a hiring model to discuss and prepare your enquiry for <a href="mailto:info@developerzhub.com">info@developerzhub.com</a>.</p><HiringBrief stack={p.name}/><p className="hs-animate">Prefer a call? <Link href="/contact/">Book a free scoping call ↗</Link></p></section>
  <section className="section hiring-section hiring-footer hs-animate"><h2 className="hs-animate">Explore related expertise and evidence</h2><p className="hs-animate">Compare the linked roles with the {p.name} scope before choosing the next step.</p><nav className="hiring-related hs-stagger hs-animate" aria-label="Related hiring resources">{p.related.map(link=><Link href={link.path} key={link.path}>{link.label} ↗</Link>)}<Link href={p.guide.path}>{p.guide.label} ↗</Link><Link href="/portfolio/">MVP portfolio ↗</Link></nav></section>
 </main>;
}
