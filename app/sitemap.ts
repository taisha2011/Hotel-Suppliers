import type {MetadataRoute} from 'next';
import {products,categories} from '@/lib/products';

const origin='https://www.wjstay.com';
const staticPaths=[
  '/',
  '/cabins',
  '/textiles',
  '/textiles/products',
  '/textiles/about',
  '/textiles/contact',
  '/textiles/customization',
  '/textiles/for-distributors',
  '/textiles/for-hotels',
  '/textiles/match-my-linen',
  '/textiles/privacy',
  '/textiles/business-notice',
  '/textiles/quality',
  '/textiles/request-a-quote',
];
const paths=[...staticPaths,...categories.map(c=>`/textiles/products/${c.slug}`),...products.map(p=>`/textiles/product/${p.slug}`)];
const locales=['en','es','pt'] as const;
const prefix=(locale:typeof locales[number])=>locale==='en'?'':`/${locale}`;
const withLocale=(path:string,locale:typeof locales[number])=>`${origin}${prefix(locale)}${path==='/'?'':path}/`;

export default function sitemap():MetadataRoute.Sitemap{
  return paths.map(path=>({
    url:withLocale(path,'en'),
    lastModified:new Date(),
    changeFrequency:path.includes('/product/')?'monthly':'weekly',
    priority:path==='/'?1:path==='/cabins'||path==='/textiles'?0.9:path.includes('/product/')?0.7:0.8,
    alternates:{languages:{'en-US':withLocale(path,'en'),'es-419':withLocale(path,'es'),'pt-BR':withLocale(path,'pt'),'x-default':withLocale(path,'en')}},
  }));
}
