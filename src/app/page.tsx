import React from 'react';
import { SiteHeader } from '@/components/site-header';
import { HeroSection } from '@/components/hero-section';
import { FeaturesSection } from '@/components/features-section';
import { CalendarSubscription } from '@/components/calendar-subscription';
import { ApiEndpoints } from '@/components/api-endpoints';
import { CodePreview } from '@/components/code-preview';
import { Footer } from '@/components/footer';
import packageJson from '../../package.json';

export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <HeroSection version={packageJson?.version} />
        <FeaturesSection />
        <ApiEndpoints />
        <CodePreview />
        <CalendarSubscription />
      </main>

      <Footer version={packageJson?.version} />
    </div>
  );
}
