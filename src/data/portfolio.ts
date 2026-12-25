export interface ExhibitionChapter {
  id: string;
  index: string;
  label: string;
  shortLabel: string;
  theme: 'dark' | 'light';
}

export interface ExhibitionGalleryFrame {
  src: string;
  alt: string;
  caption: string;
  aspectRatio?: string;
}

export interface ExhibitionPlate {
  id: string;
  index: string;
  status: string;
  title: string;
  category: string;
  subtitle: string;
  year: string;
  roles: string[];
  medium: string;
  image: string;
  imageAlt: string;
  caption: string;
  aspect: 'landscape' | 'wide';
  gallery?: ExhibitionGalleryFrame[];
  overview: string;
  architecture: string;
  outcome: string;
  thirdSectionLabel?: string;
  stack: string[];
}

export interface SocialLinkConfig {
  label: string;
  href: string; // Leave empty ('') to hide until configured
}

export interface ContactConfig {
  email: string; // Leave empty ('') to hide email/copy action until configured
  socialLinks: SocialLinkConfig[];
}

export interface ProductLayerSpec {
  id: string;
  index: string;
  name: string;
  role: string;
}

export const PROFILE = {
  name: 'Amir Moradsaleh',
  monogram: 'AM',
  taglineLineOne: 'Design with intention.',
  taglineLineTwo: 'Build with precision.',
  roles: ['UI/UX Designer', 'Frontend Developer', 'Backend Developer'],
  editionNote: 'Portfolio Foundation · Digital Exhibition',
};

/**
 * Editable contact configuration.
 * Only populated values are rendered in the Contact scene — zero invented links.
 */
export const CONTACT_CONFIG: ContactConfig = {
  email: 'amirmoradsaleh72@gmail.com',
  socialLinks: [
    // Add your real profile URLs here when ready (empty hrefs remain hidden)
    { label: 'GitHub', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'X / Twitter', href: '' },
  ],
};

export const CHAPTERS: ExhibitionChapter[] = [
  { id: 'entrance', index: '01', label: 'The Entrance', shortLabel: 'Entrance', theme: 'dark' },
  { id: 'philosophy', index: '02', label: 'The Philosophy', shortLabel: 'Philosophy', theme: 'dark' },
  { id: 'about', index: '03', label: 'About', shortLabel: 'About', theme: 'light' },
  { id: 'uiux', index: '04', label: 'UI/UX Design', shortLabel: 'UI/UX', theme: 'dark' },
  { id: 'frontend', index: '05', label: 'Frontend Development', shortLabel: 'Frontend', theme: 'dark' },
  { id: 'backend', index: '06', label: 'Backend Development', shortLabel: 'Backend', theme: 'dark' },
  { id: 'product', index: '07', label: 'From Idea to Product', shortLabel: 'Product', theme: 'light' },
  { id: 'surface', index: '08', label: 'Beyond the Surface', shortLabel: 'Layers', theme: 'dark' },
  { id: 'work', index: '09', label: 'Selected Work', shortLabel: 'Work', theme: 'dark' },
  { id: 'process', index: '10', label: 'My Process', shortLabel: 'Process', theme: 'dark' },
  { id: 'statement', index: '11', label: 'The Final Statement', shortLabel: 'Statement', theme: 'dark' },
  { id: 'contact', index: '12', label: 'Contact', shortLabel: 'Contact', theme: 'light' },
];

export const STACK_LAYERS: ProductLayerSpec[] = [
  { id: 'experience', index: '01', name: 'Experience', role: 'Clarity, intent & narrative rhythm' },
  { id: 'interface', index: '02', name: 'Interface', role: 'Typography, proportion & visual hierarchy' },
  { id: 'frontend', index: '03', name: 'Frontend', role: 'Interactive components, state & motion' },
  { id: 'api', index: '04', name: 'API', role: 'Typed contracts & structured boundaries' },
  { id: 'backend', index: '05', name: 'Backend', role: 'Service logic, rules & orchestration' },
  { id: 'database', index: '06', name: 'Database', role: 'Durable relational & document persistence' },
];

/**
 * Editable local project catalogue.
 * Showcases shipped personal engineering, full-time enterprise builds, and client UI/UX work.
 */
export const EXHIBITION_PLATES: ExhibitionPlate[] = [
  {
    id: 'convert24',
    index: '01',
    status: 'Personal Project · Live',
    title: 'Convert24 — Browser Utility & CMS',
    category: 'Full-Stack Product · Research Build',
    subtitle:
      'A 100% client-side JavaScript suite performing file conversion and compression directly in the browser — eliminating server compute cost and guaranteeing maximum file privacy, paired with a self-hosted PostgreSQL CMS.',
    year: 'Active',
    roles: ['UI/UX Design', 'Frontend Development', 'Backend & CMS Architecture'],
    medium: 'JavaScript · Web APIs · PostgreSQL · Prisma · Technical SEO',
    image: '/assets/aistudio/image_e05533eb.png',
    imageAlt:
      'Convert24 public web application featuring a dark gradient interface, quick tool search, and 25 browser-native file utilities',
    caption:
      'Fig. 1 — Convert24 public platform running 25 media, image, and PDF tools entirely inside the user browser.',
    aspect: 'wide',
    gallery: [
      {
        src: '/assets/aistudio/image_e05533eb.png',
        alt: 'Convert24 public web application featuring a dark gradient interface, quick tool search, and 25 browser-native file utilities',
        caption:
          'Fig. 1 — Public tool hub executing conversion, compression, resizing, and PDF workflows client-side with zero uploads.',
        aspectRatio: '1904 / 835',
      },
      {
        src: '/assets/aistudio/image_acb07455.png',
        alt: 'Convert24 JPG to PNG converter page featuring structured SEO editorial copy, breadcrumb hierarchy, and client-side batch file dropzone',
        caption:
          'Fig. 2 — Dedicated tool view combining structured technical SEO content with instant browser-side batch conversion.',
        aspectRatio: '1904 / 895',
      },
      {
        src: '/assets/convert24-cms-overview.png',
        alt: 'Convert24 self-hosted CMS Control Center dashboard showing page management, tool overrides, database status, and redacted audit logs',
        caption:
          'Fig. 3 — Self-hosted CMS Control Center featuring page duplication, inline content editing, RBAC security, and technical SEO management (sensitive IDs redacted).',
        aspectRatio: '1904 / 895',
      },
    ],
    overview:
      'Started as a personal research and engineering challenge to overcome recurring pain points with online file converters: subscription paywalls, strict file-size caps, degraded compression quality, and uploading private documents to remote servers. Convert24 runs conversion and compression completely inside the browser using pure JavaScript — driving server processing costs to zero while keeping user files strictly on their own device.',
    architecture:
      'On the client side, 25 JavaScript-powered image and PDF utilities process files locally with instant response times. Behind it sits a custom self-hosted CMS Control Center powered by PostgreSQL and Prisma — supporting page duplication, an inline visual/content editor, per-tool overrides, 5-role RBAC, HttpOnly JWT sessions, revision tracking, and full audit logging.',
    outcome:
      'Engineered with disciplined technical SEO throughout: dedicated page and tool SEO models, structured metadata controls, clean canonical routing, draft/publish workflows, and automated backup/restore — combining zero-upload client privacy with a maintainable publishing architecture.',
    thirdSectionLabel: 'Direction & SEO',
    stack: [
      'JavaScript (Client-Side Engine)',
      'PostgreSQL & Prisma',
      'Inline CMS & Page Duplication',
      'Technical SEO Architecture',
      'RBAC & Audit Trails',
    ],
  },
  {
    id: 'gol-mohammadi-erp',
    index: '02',
    status: 'Full-Time Build · Live',
    title: 'Gol Mohammadi Protein — Enterprise ERP',
    category: 'Enterprise ERP · End-to-End Platform',
    subtitle:
      'A comprehensive, production-grade ERP platform serving ~60 daily active users — evolving over two years from a Sales CRM into a unified operational backbone covering production, weighing, live inventory, dispatch, invoicing, credit control, and finance.',
    year: '2 Years · Active',
    roles: [
      'UX Research & ISO Process Design',
      'UI/UX Design',
      'Frontend & Mobile Development',
      'Backend & Database Architecture',
    ],
    medium: 'Next.js · React Native · TypeScript · PostgreSQL · Prisma',
    image: '/assets/aistudio/Screenshot_From_2026-12-24_21-47-50_fae94008.png',
    imageAlt:
      'Gol Mohammadi Protein ERP live inventory board displaying real-time fresh and frozen stock, pricing inputs, sales priority, and emergency alerts alongside an online product sidebar',
    caption:
      'Fig. 1 — Real-time inventory and dynamic pricing board connecting warehouse stock weights directly to active sales desks.',
    aspect: 'wide',
    gallery: [
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-24_21-47-50_fae94008.png',
        alt: 'Gol Mohammadi Protein ERP live inventory and dynamic pricing dashboard with fresh and frozen product categories, stock alerts, and real-time online sidebar',
        caption:
          'Fig. 1 — Live Inventory & Pricing Board: unified fresh/frozen stock tracking, instant price edits, sales priority flags, out-of-stock alerts, and emergency sell-down triggers.',
        aspectRatio: '1920 / 893',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-24_21-48-42_f1af14d5.png',
        alt: 'Gol Mohammadi Protein ERP high-speed order entry cart showing multi-category items, live available weights, inline price controls, and order summary',
        caption:
          'Fig. 2 — High-Speed Order Entry & Cart: rapid multi-category ordering synced to live warehouse weights, inline pricing controls, and instant basket calculation.',
        aspectRatio: '1920 / 893',
      },
      {
        src: '/assets/gol-mohammadi-erp-crm.png',
        alt: 'Gol Mohammadi Protein ERP customer account dossier with credit eligibility status, follow-up timeline, and internal threaded CRM handoffs (customer details redacted)',
        caption:
          'Fig. 3 — Account Dossier & Internal CRM: centralized client profiles, credit/financial clearance status, sales follow-ups, and threaded internal handoffs between teams (customer details redacted).',
        aspectRatio: '1920 / 893',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-24_21-48-04_5b91e04f.png',
        alt: 'Gol Mohammadi Protein ERP dispatch and fleet logistics screen featuring weekly order calendar, pre-order priority rules, weighing locks, and driver assignment',
        caption:
          'Fig. 4 — Dispatch & Fleet Logistics: weekly fulfillment calendar separating confirmed orders from pre-orders, weighing-gated approval states, zone routing, and driver assignment.',
        aspectRatio: '1920 / 893',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-24_21-48-19_2340c23b.png',
        alt: 'Gol Mohammadi Protein ERP role-based access control matrix showing 8 operational groups and 66 granular view and edit permissions',
        caption:
          'Fig. 5 — Granular RBAC & Security Matrix: 8 operational role groups and 66 field- and action-level View / Edit toggles separating sales, credit, production, invoicing, and dispatch.',
        aspectRatio: '1920 / 893',
      },
    ],
    overview:
      'Designed and built over approximately two years as a full-time, sole product and engineering initiative for Gol Mohammadi Protein. What began as a focused Sales CRM evolved organically—alongside real daily operations—into a mission-critical, end-to-end ERP platform now used by roughly 60 employees across Sales, CRM, Credit Approval, Production & Weighing, Warehouse & Inventory, Dispatch & Fleet Logistics, Invoicing, and Accounting/Finance.',
    architecture:
      'Every layer—from UX research and workflow architecture to web/mobile interfaces, backend APIs, and relational database modeling—was authored end-to-end using Next.js, React Native, TypeScript, PostgreSQL, and Prisma. The platform enforces strict operational state gates (e.g., credit verification before production, weighing confirmation before dispatch approval), live inventory synchronization with an always-on stock board, threaded internal case referrals, and a granular RBAC matrix with 8 role groups and 66 field- and action-level View/Edit permissions.',
    outcome:
      'Because I worked full-time inside the organization, the engagement extended far beyond software delivery: I conducted deep on-floor UX research with every department, mapped and standardized cross-team workflows, authored formal operational processes and ISO documentation, and iterated directly against real fulfillment bottlenecks—replacing fragmented spreadsheets and manual handoffs with a single traceable, auditable system running daily operations at scale.',
    thirdSectionLabel: 'Process, ISO & Impact',
    stack: [
      'Next.js',
      'React Native',
      'TypeScript',
      'PostgreSQL',
      'Prisma ORM',
      'Granular RBAC (66 Permissions)',
      'UX Research & ISO Process Design',
    ],
  },
  {
    id: 'enterprise-iam',
    index: '03',
    status: 'Client Project · UI/UX Design',
    title: 'Enterprise IAM Platform',
    category: 'Identity & Access Management · UK',
    subtitle:
      'Enterprise authentication and authorization interface designed for a UK-based company — transforming complex security policies, real-time monitoring, and multi-app administration into a calm Dark & Light Mode experience.',
    year: 'UK · Manchester',
    roles: ['UI/UX Design', 'Design System', 'Information Architecture'],
    medium: 'Dark & Light Mode UI · Component System · Security Dashboard',
    image: '/assets/aistudio/Desktop_-_Dashboard_-_Dark_Mode_d28aa2e4.png',
    imageAlt:
      'Enterprise IAM Platform dark mode dashboard displaying server time, total apps, active users, authentication attempts chart, suspicious IP tracker, and geographic login map',
    caption:
      'Fig. 1 — Centralized security dashboard monitoring authentication attempts, suspicious IPs, geographic login activity, and application health in dark mode.',
    aspect: 'wide',
    gallery: [
      {
        src: '/assets/aistudio/Desktop_-_Dashboard_-_Dark_Mode_d28aa2e4.png',
        alt: 'Enterprise IAM Platform security dashboard in dark mode with KPI cards, authentication attempts chart, suspicious IP tracker, geo login map, and application summaries',
        caption:
          'Fig. 1 — Security Dashboard (Dark Mode): real-time KPI overview, successful vs. failed authentication trends, suspicious IP tracker, geographic login map, and per-app user status.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Dashboard_-_Light_Mode_c2b1dc1b.png',
        alt: 'Enterprise IAM Platform security dashboard in light mode with matching layout, violet accent, KPI cards, charts, and geographic login map',
        caption:
          'Fig. 2 — Security Dashboard (Light Mode): complete visual parity with calibrated surface contrast and violet accent hierarchy for bright working environments.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Dark_Mode_9625f12e.png',
        alt: 'Enterprise IAM Platform application list screen in dark mode showing client IDs, scopes, locked status badges, search bar, and add new application action',
        caption:
          'Fig. 3 — Application Management (Dark Mode): structured registry for client applications with search, sortable scopes, lock-status indicators, and quick operations.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Light_Mode_3e4d794c.png',
        alt: 'Enterprise IAM Platform application list screen in light mode showing client IDs, scopes, locked status badges, and row actions',
        caption:
          'Fig. 4 — Application Management (Light Mode): streamlined table density and clear status semantics for scanning hundreds of registered websites and apps.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Settings_General__-_Dark_Mode_4c326886.png',
        alt: 'Enterprise IAM Platform general settings in dark mode with default theme selector previews and language and timezone controls',
        caption:
          'Fig. 5 — General Settings (Dark Mode): visual theme-mode previews alongside language and timezone configuration panels.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Settings_General__-_Light_Mode_64738443.png',
        alt: 'Enterprise IAM Platform general settings in light mode with active light mode card selected and violet focus styling',
        caption:
          'Fig. 6 — General Settings (Light Mode): consistent card rhythm, tabbed navigation, and focused violet selection states.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Settings_Profile__-_Dark_Mode_52ed3b18.png',
        alt: 'Enterprise IAM Platform profile settings in dark mode with user details form, character counters, avatar control, and password change panel',
        caption:
          'Fig. 7 — Profile & Security Settings (Dark Mode): organized form grouping with character counters, avatar management, and dedicated password reset workflow.',
        aspectRatio: '1440 / 950',
      },
      {
        src: '/assets/aistudio/Desktop_-_Settings_Profile__-_Light_Mode_bab29ac4.png',
        alt: 'Enterprise IAM Platform profile settings in light mode with structured form inputs, avatar card, and password update panel',
        caption:
          'Fig. 8 — Profile & Security Settings (Light Mode): clean input hierarchy and validation feedback designed to reduce friction during account updates.',
        aspectRatio: '1440 / 950',
      },
    ],
    overview:
      'Designed the UI/UX for an enterprise Identity and Access Management (IAM) platform developed for a UK-based company managed by Dr. Mahyar Betani, an Iranian medical doctor based in Manchester. The platform provides authentication and authorization services to businesses, enabling them to register their websites and applications, monitor specialist activities in real time, and access detailed security reports through a centralized dashboard.',
    architecture:
      'The primary design challenge was transforming complex security configurations and technical data into an intuitive, accessible, and structured user experience. I focused on establishing a clear visual hierarchy, simplifying multi-step application registration, and creating an organized dashboard that allows administrators to monitor authentication attempts, suspicious IP addresses, geographic login activity, and user access permissions.',
    outcome:
      'The visual design follows a minimalist, modern approach with a consistent component system, a distinctive violet accent color, and carefully structured layouts. Both light and dark modes were designed to maintain visual consistency and support different working environments. Every design decision was guided by the goal of reducing cognitive load, improving operational efficiency, and making complex security management more approachable.',
    thirdSectionLabel: 'Visual System & Impact',
    stack: [
      'UI/UX Design',
      'Design System',
      'Dark & Light Modes',
      'Security Dashboards',
      'Information Architecture',
    ],
  },
  {
    id: 'babzan-inventory',
    index: '04',
    status: 'End-to-End Build · Deployed',
    title: 'Babzan — Industrial Catering Inventory & BOM System',
    category: 'Inventory, Recipe & Production Control',
    subtitle:
      'An end-to-end warehouse, Bill of Materials (BOM), and shortage-forecasting system built for industrial catering — featuring automatic recipe-based stock deduction, real-time stocktaking, offline-ready backup workflows, and an interactive step-by-step onboarding tour inside every screen.',
    year: 'Full Lifecycle',
    roles: [
      'UI/UX Design',
      'Frontend Development',
      'Backend Development',
      'Database & Deployment',
    ],
    medium: 'Smart Inventory · BOM / Recipe Deduction · Interactive Guided Tours',
    image: '/assets/aistudio/Screenshot_From_2026-12-25_16-32-49_bdbfde1e.png',
    imageAlt:
      'Babzan Inventory Management System live stocktaking table tracking raw ingredients and finished meals with reorder thresholds, categories, and real-time quantities',
    caption:
      'Fig. 1 — Live inventory and real-time stocktaking board tracking raw ingredients, finished dishes, minimum reorder thresholds, and stock status.',
    aspect: 'wide',
    gallery: [
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-25_16-32-49_bdbfde1e.png',
        alt: 'Babzan Inventory Management System live stocktaking table showing raw materials and finished food items with initial stock, live balance, unit, safety stock, and active status',
        caption:
          'Fig. 1 — Real-Time Inventory & Stocktaking: instant balance visibility across raw ingredients and finished meals, category filtering, barcode/serial search, safety-stock warnings, and offline local database status.',
        aspectRatio: '1516 / 748',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-25_16-33-23_5a4b17cc.png',
        alt: 'Babzan shortage forecasting and required raw materials dashboard highlighting items below reorder threshold and one-click addition to the active purchasing list',
        caption:
          'Fig. 2 — Shortage Forecasting & Reorder Alerts: dual-mode calculation separating production-order ingredient deficits from items below minimum stock, with one-click addition to the active purchase list.',
        aspectRatio: '1516 / 748',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-25_16-32-58_73072d23.png',
        alt: 'Babzan inbound goods receipt voucher modal with automatic voucher code, optional invoice ID, Solar date, warehouse selector, supplier assignment, and item line builder',
        caption:
          'Fig. 3 — Inbound Goods Receipt & Stock Vouchers: structured receipt entry with automatic voucher numbering, supplier/warehouse assignment, unit selection, optional base pricing, and transport notes.',
        aspectRatio: '1516 / 748',
      },
      {
        src: '/assets/aistudio/Screenshot_From_2026-12-25_16-32-33_e3365adf.png',
        alt: 'Babzan base definitions page showing an interactive step-by-step guided tutorial popup spotlighting UI controls with progress percentage and next/previous navigation',
        caption:
          'Fig. 4 — Built-in Interactive Guided Tutorial: contextual spotlight tours embedded on every screen, walking staff step by step through each workflow with live progress tracking and completion controls.',
        aspectRatio: '1516 / 748',
      },
    ],
    overview:
      'Designed, engineered, and deployed independently from start to finish for Babzan Industrial Catering — covering UI/UX design, frontend development, backend services, relational database modeling, and production deployment. The platform replaces manual spreadsheets and error-prone stock counts with a cohesive control system built specifically around high-volume kitchen production and warehouse discipline.',
    architecture:
      'Built around smart inventory control and recipe-linked production logic. Raw ingredients, finished dishes, warehouses, units of measure, suppliers, and user accounts live inside structured base definitions. Every production batch executes automatic Bill of Materials (BOM) deduction based on its defined recipe and serving count, while inbound/outbound vouchers maintain a complete movement ledger. A dedicated shortage-forecasting engine detects both upcoming production-order deficits and items falling below safety thresholds, feeding directly into the active purchasing list — backed by offline-capable local database operation and one-click backup and restore.',
    outcome:
      'To guarantee effortless adoption across warehouse staff and kitchen operators with varying technical familiarity, I engineered a contextual, step-by-step interactive tutorial system embedded directly into every page. Each guided tour spotlights the live interface elements in sequence, tracks completion progress, and teaches every action available on that screen — dramatically lowering training friction while keeping daily operations accurate and auditable.',
    thirdSectionLabel: 'Guided Onboarding & Impact',
    stack: [
      'UI/UX Design',
      'Full-Stack Engineering',
      'BOM & Recipe Deduction',
      'Shortage Forecasting',
      'Offline-Ready Backup & Restore',
      'Interactive Step-by-Step Tours',
    ],
  },
  {
    id: 'yekot',
    index: '05',
    status: 'Client Project · UI/UX Design',
    title: 'Yekot — Digital Agency Website',
    category: 'Digital Agency · Brand & Web UI',
    subtitle:
      'UI/UX design for a Tehran-based digital agency commissioned by Raymond — uniting expressive typography, vibrant pink accents, geometric motifs, and a structured conversion journey.',
    year: 'Tehran · Raymond',
    roles: ['UI/UX Design', 'Visual Identity', 'Information Architecture'],
    medium: 'Landing Page · Service Architecture · Portfolio Showcase',
    image: '/assets/aistudio/Yekot_digital_design_landing_page_0e756e9e.png',
    imageAlt:
      'Yekot digital agency hero section featuring bold navy and vibrant pink typography, Get Started and Portfolio CTAs, soft blush accents, and key reach metrics',
    caption:
      'Fig. 1 — Hero landing page introducing Yekot with bold navy/pink hierarchy, dual calls to action, illustrated flourishes, and reach metrics.',
    aspect: 'wide',
    gallery: [
      {
        src: '/assets/aistudio/Yekot_digital_design_landing_page_0e756e9e.png',
        alt: 'Yekot digital agency landing page hero featuring bold typography, navigation bar, Get Started and Portfolio buttons, smiling developer centerpiece, and 500+ projects / 14M+ users metrics',
        caption:
          'Fig. 1 — Hero Experience: expressive navy and pink typography on a soft blush canvas, paired with clear primary actions and agency proof points.',
        aspectRatio: '1286 / 1223',
      },
      {
        src: '/assets/aistudio/What_We_Do__Back-end_Development_8259b801.png',
        alt: 'Yekot What We Do services arc highlighting Back-end Development alongside colorful rotated geometric icon tiles for engineering, databases, design, and strategy',
        caption:
          'Fig. 2 — Services Exploration: playful arc of geometric service tiles guiding visitors across web, mobile, UI/UX design, and back-end development capabilities.',
        aspectRatio: '1672 / 941',
      },
      {
        src: '/assets/aistudio/View_All_Projects_with_Pink_Arrow_1ee860e2.png',
        alt: 'Yekot Our Portfolio section presenting five vertical showcase cards for branding, web, and mobile work above a View All Projects link with a pink arrow',
        caption:
          'Fig. 3 — Portfolio Showcase: curated horizontal card gallery highlighting past digital products and brand systems with a clear path to explore all projects.',
        aspectRatio: '1672 / 941',
      },
    ],
    overview:
      "I designed the UI/UX of Yekot, a digital agency website commissioned by Raymond, a Tehran-based company specializing in digital solutions. The primary objective was to create a distinctive digital presence that communicates the company's expertise in web development, mobile application development, UI/UX design, and backend development while establishing trust with potential clients.",
    architecture:
      "The user experience was structured around a clear and engaging journey, guiding visitors from the initial introduction through service exploration, portfolio showcases, client testimonials, and frequently asked questions. Each section was strategically positioned to help visitors understand the company's capabilities, evaluate its previous work, and establish a connection with the brand.",
    outcome:
      'The visual identity combines expressive typography, vibrant pink accents, soft backgrounds, colorful geometric elements, and custom-style illustrations. A distinctive dotted pathway connects the service sections, creating visual continuity and encouraging users to explore the page. The overall design balances creativity and professionalism, giving Yekot a recognizable personality while maintaining clarity and usability.',
    thirdSectionLabel: 'Visual Identity & Craft',
    stack: [
      'UI/UX Design',
      'Visual Identity',
      'Agency Web Experience',
      'Geometric Illustration System',
      'Conversion-Focused IA',
    ],
  },
];

export const PROCESS_STAGES = [
  {
    index: '01',
    title: 'Discover',
    description: 'Listen closely, map intent, and surface the real question behind the brief.',
  },
  {
    index: '02',
    title: 'Define',
    description: 'Distill constraints, architecture, and clear priorities into a shared direction.',
  },
  {
    index: '03',
    title: 'Design',
    description: 'Shape typographic grids, interaction flow, and calm visual hierarchy.',
  },
  {
    index: '04',
    title: 'Develop',
    description: 'Build modular interfaces, choreographed motion, and dependable systems.',
  },
  {
    index: '05',
    title: 'Refine',
    description: 'Tune rhythm, accessibility, contrast, and every micro-interaction detail.',
  },
  {
    index: '06',
    title: 'Deliver',
    description: 'Ship clean, documented, resilient craft built to stay clear over time.',
  },
];
