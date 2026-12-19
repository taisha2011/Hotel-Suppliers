import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');
const nextConfig: NextConfig = {
  trailingSlash: true,
  images: {unoptimized: true},
  async redirects(){
    const legacy=['products','product','about','contact','customization','for-distributors','for-hotels','match-my-linen','privacy','business-notice','quality','request-a-quote'];
    return legacy.flatMap((path)=>[
      {source:`/${path}/:path*`,destination:`/textiles/${path}/:path*`,permanent:true},
      {source:`/:locale(en|es|pt)/${path}/:path*`,destination:`/:locale/textiles/${path}/:path*`,permanent:true}
    ]);
  }
};

export default withNextIntl(nextConfig);
