'use client';
import {useLocale} from 'next-intl';
import {usePathname} from '@/i18n/navigation';
import Link from '@/components/site-link';
import {LanguageSelector} from '@/components/language-selector';
import {ArrowUpRight,Menu} from 'lucide-react';
import {Sheet,SheetContent,SheetTitle,SheetTrigger} from '@/components/ui/sheet';

const copy={
  en:{top:'HOSPITALITY SUPPLY · TEXTILES & READY-TO-STAY CABINS',detail:'Based in Hangzhou, Zhejiang, China',home:'Home',textiles:'Hotel Textiles',cabins:'Glamping Cabins',about:'About WJ Stay',quote:'Request a quote',products:'Products',match:'Match a Spec',distributors:'Distributors',hotels:'Hotels',customization:'Customization',quality:'Quality',global:'Main navigation',linen:'Textile services'},
  es:{top:'SUMINISTROS PARA HOSPITALIDAD · TEXTILES Y CABAÑAS',detail:'Con sede en Hangzhou, Zhejiang, China',home:'Inicio',textiles:'Textiles hoteleros',cabins:'Cabañas glamping',about:'Sobre WJ Stay',quote:'Solicitar cotización',products:'Productos',match:'Igualar especificación',distributors:'Distribuidores',hotels:'Hoteles',customization:'Personalización',quality:'Calidad',global:'Navegación principal',linen:'Servicios textiles'},
  pt:{top:'FORNECIMENTO PARA HOTELARIA · ENXOVAIS E CABANAS',detail:'Com sede em Hangzhou, Zhejiang, China',home:'Início',textiles:'Enxovais hoteleiros',cabins:'Cabines glamping',about:'Sobre a WJ Stay',quote:'Solicitar cotação',products:'Produtos',match:'Comparar especificação',distributors:'Distribuidores',hotels:'Hotéis',customization:'Personalização',quality:'Qualidade',global:'Navegação principal',linen:'Serviços de enxoval'}
} as const;

const textileLinks=[['/products','products'],['/match-my-linen','match'],['/for-distributors','distributors'],['/for-hotels','hotels'],['/customization','customization'],['/quality','quality']] as const;

export function SiteHeader(){
  const locale=useLocale() as keyof typeof copy;
  const t=copy[locale]??copy.en;
  const pathname=usePathname();
  const onTextiles=pathname.startsWith('/textiles');
  const mainLinks=[['/','home'],['/textiles','textiles'],['/cabins','cabins'],['/#about','about']] as const;
  return <><div className="topbar"><span>{t.top}</span><span>{t.detail}</span></div><header className="header group-header">
    <Link className="brand group-brand" href="/" global aria-label="WJ Stay Group home">WJ STAY<span>GROUP</span></Link>
    <div className="header-nav-stack"><nav className="desktop-nav group-nav" aria-label={t.global}>{mainLinks.map(([href,key])=><Link key={key} href={href} global aria-current={(key==='textiles'&&onTextiles)||(key==='cabins'&&pathname.startsWith('/cabins'))?'page':undefined}>{t[key]}</Link>)}</nav>
      {onTextiles&&<nav className="textile-subnav" aria-label={t.linen}>{textileLinks.map(([href,key])=><Link key={key} href={href}>{t[key]}</Link>)}</nav>}
    </div>
    <LanguageSelector/><Link href={onTextiles?'/request-a-quote':'/cabins/#contact'} className="button compact desktop-quote">{t.quote} <ArrowUpRight size={16}/></Link>
    <Sheet><SheetTrigger className="mobile-menu-button" aria-label="Open navigation"><Menu size={24}/></SheetTrigger><SheetContent side="right" className="mobile-menu-panel"><SheetTitle className="mobile-menu-title">WJ STAY GROUP</SheetTitle><nav aria-label={t.global}>{mainLinks.map(([href,key])=><Link key={key} href={href} global>{t[key]}</Link>)}</nav>{onTextiles&&<nav className="mobile-textile-links" aria-label={t.linen}>{textileLinks.map(([href,key])=><Link key={key} href={href}>{t[key]}</Link>)}</nav>}<LanguageSelector mobile/><Link href={onTextiles?'/request-a-quote':'/cabins/#contact'} className="button">{t.quote} <ArrowUpRight size={16}/></Link></SheetContent></Sheet>
  </header></>;
}
