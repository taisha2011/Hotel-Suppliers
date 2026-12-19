'use client';
import type {ComponentProps} from 'react';
import {Link, usePathname} from '@/i18n/navigation';
type Props = Omit<ComponentProps<typeof Link>, 'href'> & {href: string; global?: boolean};
export default function SiteLink({href, global=false, ...props}: Props) {
  const pathname=usePathname();
  const onTextiles=pathname.startsWith('/textiles');
  const resolved=onTextiles&&!global&&href.startsWith('/')&&!href.startsWith('/textiles')?`/textiles${href==='/'?'':href}`:href;
  return <Link href={resolved as '/'} {...props}/>;
}
