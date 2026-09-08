-- Seed data for services
INSERT INTO services (name, slug, description, category, icon, features, active) VALUES
(
  'WordPress Development',
  'wordpress',
  'Custom WordPress websites, themes, and plugins built for performance and scalability. From business sites to complex web applications.',
  'CMS',
  'wordpress',
  '["Custom Theme Development","Plugin Development & Integration","SEO Optimization","Performance Tuning","Responsive Design","Content Migration","WooCommerce Integration","Multisite Setup","Security Hardening","Backup Solutions"]'::jsonb,
  true
),
(
  'WooCommerce Solutions',
  'woocommerce',
  'Full-featured e-commerce stores with WooCommerce. Payment gateways, inventory management, and custom checkout experiences.',
  'E-Commerce',
  'shopping-cart',
  '["Custom Store Design","Payment Gateway Integration","Inventory Management","Shipping Configuration","Product Variations","Coupon & Discount System","Order Management","Tax Configuration","Multi-currency Support","Analytics Dashboard"]'::jsonb,
  true
),
(
  'Laravel Development',
  'laravel',
  'Enterprise-grade web applications using Laravel. REST APIs, microservices, and complex business logic implementation.',
  'Backend',
  'code',
  '["RESTful API Development","Microservices Architecture","Queue & Job Processing","Database Design & Migrations","Authentication & Authorization","Real-time Applications","Payment Integration","Third-party API Integration","Testing & CI/CD","Performance Optimization"]'::jsonb,
  true
),
(
  'Next.js Development',
  'nextjs',
  'Modern React applications with Next.js. Server-side rendering, static generation, and full-stack capabilities.',
  'Frontend',
  'layers',
  '["Server-Side Rendering (SSR)","Static Site Generation (SSG)","API Routes","Authentication Flows","Database Integration","Performance Optimization","SEO Implementation","Responsive Design","State Management","Deployment & DevOps"]'::jsonb,
  true
),
(
  'AI Solutions',
  'ai',
  'Custom AI and machine learning solutions. Chatbots, document processing, predictive analytics, and intelligent automation.',
  'AI/ML',
  'cpu',
  '["Custom Chatbot Development","Document Processing & OCR","Natural Language Processing","Predictive Analytics","Image Recognition","Sentiment Analysis","Recommendation Systems","AI-powered Search","Workflow Automation","API Integration"]'::jsonb,
  true
),
(
  'Automation & Integration',
  'automation',
  'Streamline your business processes with custom automation. API integrations, workflow automation, and data synchronization.',
  'Integration',
  'zap',
  '["Workflow Automation","API Integrations","Data Synchronization","Scheduled Tasks","Email Automation","CRM Integration","ERP Connectivity","Custom Webhooks","Event-driven Architecture","Monitoring & Alerts"]'::jsonb,
  true
),
(
  'Full-Stack Development',
  'fullstack',
  'End-to-end web application development. From database design to frontend interfaces, complete solution delivery.',
  'Full-Stack',
  'layers',
  '["Database Design & Architecture","Backend API Development","Frontend Implementation","Authentication Systems","Real-time Features","Cloud Deployment","Performance Optimization","Security Implementation","Testing & QA","Documentation"]'::jsonb,
  true
),
(
  'API Development',
  'api',
  'Robust and scalable API solutions. RESTful services, GraphQL, and webhook implementations for seamless integrations.',
  'Backend',
  'share-2',
  '["RESTful API Design","GraphQL Implementation","WebSocket Services","API Documentation","Rate Limiting & Security","Versioning Strategy","Third-party Integration","Webhook Development","API Testing","Monitoring & Analytics"]'::jsonb,
  true
),
(
  'Maintenance & Support',
  'maintenance',
  'Ongoing website maintenance, security updates, performance monitoring, and technical support.',
  'Support',
  'settings',
  '["Security Updates & Patches","Performance Monitoring","Content Updates","Backup Management","Uptime Monitoring","Bug Fixes","SSL Certificate Management","Server Management","Technical Support","Monthly Reporting"]'::jsonb,
  true
),
(
  'Custom Solutions',
  'other',
  'Tailored development solutions for unique business requirements. Contact us to discuss your specific needs.',
  'Custom',
  'puzzle',
  '["Requirements Analysis","Solution Architecture","Custom Development","Integration Services","Testing & QA","Deployment","Training & Documentation","Ongoing Support","Scalability Planning","Security Auditing"]'::jsonb,
  true
);

-- Seed data for pricing_rules
INSERT INTO pricing_rules (technology, complexity, min_hours, max_hours, rate_multiplier, active) VALUES
-- WordPress
('wordpress', 'low', 8, 20, 1.0, true),
('wordpress', 'medium', 20, 60, 1.2, true),
('wordpress', 'high', 60, 200, 1.5, true),
-- WooCommerce
('woocommerce', 'low', 16, 40, 1.1, true),
('woocommerce', 'medium', 40, 120, 1.3, true),
('woocommerce', 'high', 120, 300, 1.6, true),
-- Laravel
('laravel', 'low', 12, 40, 1.2, true),
('laravel', 'medium', 40, 120, 1.4, true),
('laravel', 'high', 120, 400, 1.8, true),
-- Next.js
('nextjs', 'low', 10, 30, 1.1, true),
('nextjs', 'medium', 30, 80, 1.3, true),
('nextjs', 'high', 80, 250, 1.6, true),
-- AI Solutions
('ai', 'low', 16, 40, 1.5, true),
('ai', 'medium', 40, 120, 1.8, true),
('ai', 'high', 120, 400, 2.2, true),
-- Automation
('automation', 'low', 8, 24, 1.2, true),
('automation', 'medium', 24, 80, 1.4, true),
('automation', 'high', 80, 200, 1.7, true),
-- Full-Stack
('fullstack', 'low', 20, 60, 1.3, true),
('fullstack', 'medium', 60, 200, 1.5, true),
('fullstack', 'high', 200, 600, 2.0, true),
-- API Development
('api', 'low', 8, 24, 1.1, true),
('api', 'medium', 24, 80, 1.3, true),
('api', 'high', 80, 200, 1.6, true),
-- Maintenance
('maintenance', 'low', 4, 8, 1.0, true),
('maintenance', 'medium', 8, 20, 1.0, true),
('maintenance', 'high', 20, 40, 1.1, true),
-- Other/Custom
('other', 'low', 8, 24, 1.0, true),
('other', 'medium', 24, 80, 1.2, true),
('other', 'high', 80, 200, 1.5, true);
