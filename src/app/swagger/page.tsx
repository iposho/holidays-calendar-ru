'use client';

import dynamic from 'next/dynamic';
import 'swagger-ui-react/swagger-ui.css';

const SwaggerUI = dynamic(() => import('swagger-ui-react'), { ssr: false });

export default function SwaggerPage() {
  const swaggerUrl = '/swagger.json'; // Path to static file

  return (
    // Стили Swagger рассчитаны на светлый фон, поэтому страница всегда светлая независимо от темы сайта
    <div style={{
      minHeight: '100vh', margin: '0 auto', padding: '1rem', background: '#fff', colorScheme: 'light',
    }}
    >
      <SwaggerUI url={swaggerUrl} />
    </div>
  );
}
