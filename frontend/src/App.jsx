import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';

const apiHeaders = { 'ngrok-skip-browser-warning': 'true' };
const jsonHeaders = { ...apiHeaders, 'Content-Type': 'application/json' };
const heroSlides = [
  ['Energy Auditing', 'Identify energy waste, HVAC inefficiencies and practical savings opportunities before planning upgrades.', 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1600&q=85'],
  ['Energy Optimization', 'Tune schedules, controls and HVAC operation to reduce energy cost while protecting comfort.', 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=85'],
  ['Implementation and Technical Advisory', 'Support project planning, vendor coordination and technical decisions from assessment to execution.', 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1600&q=85']
];
const heroSlideDelay = 2000;

const rebatePrograms = {
  ON: {
    name: 'Ontario',
    headline: 'Save on Energy business incentives',
    tags: ['Retrofit Program', 'Up to 50%', 'Controls & HVAC'],
    summary: 'Ontario businesses may be able to use Save on Energy programs for eligible energy-saving equipment, controls and operational upgrades.',
    bullets: [
      'Retrofit Program incentives can cover up to 50% of eligible project costs for qualifying projects.',
      'Pre-approval may be required before purchasing or installing measures.',
      'Eligibility depends on measure type, electricity savings and program rules.'
    ],
    links: [['Save on Energy Retrofit Program', 'https://saveonenergy.ca/For-Business-and-Industry/Programs-and-incentives/Retrofit-Program']]
  },
  BC: {
    name: 'British Columbia',
    headline: 'BC Hydro business incentives',
    tags: ['Business incentives', 'Energy studies', 'Equipment upgrades'],
    summary: 'BC Hydro lists incentives and support for business energy-efficiency projects, including some building system upgrades.',
    bullets: [
      'Start with BC Hydro incentives to confirm current offers by account type.',
      'Project support can depend on electricity account, measure category and savings.',
      'Pre-approval is commonly required before work begins.'
    ],
    links: [['BC Hydro incentives', 'https://www.bchydro.com/incentives']]
  },
  AB: {
    name: 'Alberta',
    headline: 'Project-specific Alberta funding paths',
    tags: ['Capital retrofits', 'Industrial facilities', 'Energy efficiency'],
    summary: 'Alberta incentive options are more project-specific. Industrial and manufacturing facilities should review Emissions Reduction Alberta programs and municipal financing options.',
    bullets: [
      'Emissions Reduction Alberta has supported energy-efficiency-focused capital retrofits for eligible industrial and manufacturing facilities.',
      'Some municipalities may offer clean-energy financing programs for commercial buildings.',
      'Confirm current intake status before planning around funding.'
    ],
    links: [['ERA Capital Retrofits', 'https://www.eralberta.ca/semi/capital-retrofits/']]
  },
  SK: {
    name: 'Saskatchewan',
    headline: 'SaskPower Commercial Energy Optimization Program',
    tags: ['Up to $200,000', 'HVAC upgrades', 'VFDs'],
    summary: 'SaskPower CEOP supports eligible commercial energy-efficiency upgrades.',
    bullets: [
      'SaskPower describes CEOP as offering up to $200,000 back for energy-efficiency upgrades.',
      'Eligible measures may include HVAC upgrades, controls and variable frequency drives.',
      'The program is listed as running until March 31, 2027 and is offered in partnership with the Government of Canada.'
    ],
    links: [['SaskPower CEOP', 'https://www.saskpower.com/power-savings-and-programs/business/programs/commercial-energy-optimization-program']]
  },
  MB: {
    name: 'Manitoba',
    headline: 'Efficiency Manitoba business programs',
    tags: ['HVAC & controls', 'Building envelope', 'Business programs'],
    summary: 'Efficiency Manitoba offers business programs and incentives across multiple building energy categories.',
    bullets: [
      'Business program categories include HVAC & controls, building envelope, lighting and other efficiency upgrades.',
      'Eligibility depends on measure type and program stream.',
      'Applicants should confirm current incentives and pre-approval needs.'
    ],
    links: [['Efficiency Manitoba business programs', 'https://efficiencymb.ca/business']]
  },
  QC: {
    name: 'Quebec',
    headline: 'Hydro-Quebec Efficient Solutions',
    tags: ['Up to 90%', 'Up to 75%', 'HVAC control systems'],
    summary: 'Hydro-Quebec offers Efficient Solutions support for eligible efficiency measures.',
    bullets: [
      'Small businesses may receive support up to 90% of eligible costs, subject to program rules.',
      'Medium and large businesses may receive support up to 75% of eligible costs.',
      'Eligible measures can include control systems and other energy-efficiency upgrades.'
    ],
    links: [['Hydro-Quebec Efficient Solutions', 'https://www.hydroquebec.com/business/energy-savings-business/efficient-solutions.html']]
  },
  NB: {
    name: 'New Brunswick',
    headline: 'NB Power business efficiency support',
    tags: ['Business rebates', 'HVAC', 'Lighting controls'],
    summary: 'NB Power offers business efficiency support, including rebates and advice for commercial and industrial customers.',
    bullets: [
      'NB Power has described business rebates for single efficiency upgrades without requiring a prior energy audit.',
      'Measure eligibility and current rebate availability should be confirmed before quoting a project.',
      'Program fit can depend on equipment type and account category.'
    ],
    links: [['NB Power business programs', 'https://www.saveenergynb.ca/en/business/']]
  },
  NS: {
    name: 'Nova Scotia',
    headline: 'Efficiency Nova Scotia business rebates',
    tags: ['Up to 50%', 'Pre-approval over $15k', 'Retrofit or new construction'],
    summary: 'Efficiency Nova Scotia provides business rebates and project support for energy-efficient products and upgrades.',
    bullets: [
      'Business Energy Rebates may provide up to 50% in instant or mail-in rebates for eligible products.',
      'Applications can be submitted up to 90 days after purchase for many measures.',
      'Projects receiving over $15,000 in incentives require pre-approval.'
    ],
    links: [['Efficiency NS business rebates', 'https://www.efficiencyns.ca/programs-rebates/business-energy-rebates/application']]
  },
  PE: {
    name: 'Prince Edward Island',
    headline: 'efficiencyPEI business energy rebates',
    tags: ['Business rebates', 'Program status varies', 'Verify intake'],
    summary: 'efficiencyPEI has offered business energy rebates, but program availability can change quickly.',
    bullets: [
      'Use provincial energy pages to confirm active commercial programs.',
      'Some equipment rebate streams have been paused, so current status should be verified before relying on funding.',
      'Use NRCan incentive directories to confirm active programs.'
    ],
    links: [['PEI energy programs', 'https://www.princeedwardisland.ca/en/topic/energy']]
  },
  NL: {
    name: 'Newfoundland and Labrador',
    headline: 'takeCHARGE business rebates and programs',
    tags: ['Businesses', 'Utility rebates', 'Energy-saving products'],
    summary: 'takeCHARGE is operated by Newfoundland Power and Newfoundland and Labrador Hydro to provide energy-saving programs and rebates.',
    bullets: [
      'takeCHARGE provides rebates and programs for homeowners and businesses.',
      'Program fit depends on utility service area, measure type and current rebate availability.',
      'Commercial projects should verify whether business efficiency or isolated-system programs apply.'
    ],
    links: [['takeCHARGE business programs', 'https://takechargenl.ca/business/']]
  },
  YT: {
    name: 'Yukon',
    headline: 'Yukon Good Energy commercial rebates',
    tags: ['Commercial rebates', 'Building upgrades', 'Good Energy'],
    summary: 'Yukon lists commercial energy rebates for efficiency upgrades through its buildings and homes programs.',
    bullets: [
      'Yukon’s buildings and homes page includes commercial energy rebates for energy-efficiency upgrades.',
      'Mixed-use and commercial building projects may have dedicated rebate paths.',
      'Confirm eligible equipment, applicant type and current rebate amounts.'
    ],
    links: [['Yukon energy rebates', 'https://yukon.ca/en/housing-and-property/energy-efficiency']]
  },
  NT: {
    name: 'Northwest Territories',
    headline: 'Arctic Energy Alliance rebates',
    tags: ['Businesses', 'Building improvements', 'Product rebates'],
    summary: 'Arctic Energy Alliance supports NWT residents, businesses, non-profits and governments with energy-efficiency rebates and services.',
    bullets: [
      'Energy-efficient product rebates are available to residents, businesses and other organizations.',
      'Businesses, non-profits and community governments may be eligible for building upgrade rebates.',
      'Program fit depends on building type, location and equipment category.'
    ],
    links: [['AEA rebates', 'https://aea.nt.ca/program/energy-efficient-products/']]
  },
  NU: {
    name: 'Nunavut',
    headline: 'Check federal and local program availability',
    tags: ['Limited public programs', 'Federal directory', 'Project-specific'],
    summary: 'Publicly listed commercial retrofit incentives are more limited in Nunavut, so customers should verify federal, territorial and utility options for each project.',
    bullets: [
      'Use NRCan’s financial incentives directory as the starting point for active programs.',
      'Commercial projects may need project-specific funding research rather than a standard utility rebate.',
      'Eligibility may depend on community, building owner type and equipment category.'
    ],
    links: [['NRCan incentive directory', 'https://natural-resources.canada.ca/energy/funding/efficiency/4947']]
  }
};

const provinceOptions = Object.entries(rebatePrograms).map(([code, item]) => ({ code, name: item.name }));

function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = [
    ['/#platform', 'Our service'],
    ['/#buildings', 'Our project'],
    ['/#rebates', 'Government rebates', true],
    ['/#calculator', 'Savings calculator', true],
    ['/#about-us', 'About us'],
    ['/#home-contact', 'Contact us']
  ];

  return (
    <>
      <div className="ground" aria-hidden="true" />
      <div className="wind-line wind-line-a" aria-hidden="true" />
      <div className="wind-line wind-line-b" aria-hidden="true" />
      <div className="wind-turbine" aria-hidden="true">
        <svg viewBox="0 0 300 360" role="presentation">
          <path className="turbine-tower" d="M139 132 L161 132 L176 350 L124 350 Z" />
          <g className="turbine-blades">
            <path d="M150 108 C158 62 180 25 204 0 C211 44 190 86 158 112 Z" />
            <path d="M150 108 C158 62 180 25 204 0 C211 44 190 86 158 112 Z" transform="rotate(120 150 108)" />
            <path d="M150 108 C158 62 180 25 204 0 C211 44 190 86 158 112 Z" transform="rotate(240 150 108)" />
          </g>
          <circle className="turbine-hub" cx="150" cy="108" r="14" />
        </svg>
      </div>
      <header className="site-header">
        <div className="shell nav">
          <NavLink className="brand" to="/" onClick={() => setMenuOpen(false)} aria-label="Helios home">
            <span className="brand-mark" />
            <span>
              <span className="brand-name">Helios</span>
              <span className="brand-tagline">Efficient building operations</span>
            </span>
          </NavLink>
          <nav className="nav-links" aria-label="Primary navigation">
            {navItems.map(([to, label, wrap]) => <a className={wrap ? 'wrap-label' : undefined} key={to} href={to}>{label}</a>)}
          </nav>
          <div className="nav-actions">
            <NavLink className="btn btn-primary" to="/#home-contact">Book an appointment</NavLink>
            <button className="btn mobile-menu" type="button" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? 'x' : '☰'}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="mobile-panel">
            <div className="shell">
              {navItems.map(([to, label]) => <a key={to} href={to} onClick={() => setMenuOpen(false)}>{label}</a>)}
            </div>
          </div>
        )}
      </header>
      <main>
        <ScrollToHash />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/platform" element={<Navigate to="/#platform" replace />} />
          <Route path="/calculator" element={<Navigate to="/#calculator" replace />} />
          <Route path="/rebates" element={<Navigate to="/#rebates" replace />} />
          <Route path="/buildings" element={<Navigate to="/#buildings" replace />} />
          <Route path="/contact" element={<Navigate to="/#home-contact" replace />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}

function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      window.setTimeout(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 0);
      return;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, hash]);

  return null;
}

function Eyebrow({ children }) {
  return <div className="eyebrow"><span className="eyebrow-dot" />{children}</div>;
}

function PageHero({ id, eyebrow, title, accent, children }) {
  return (
    <section className="page-hero" id={id}>
      <div className="shell">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1>{title} <span className="gradient-text">{accent}</span></h1>
        <p className="hero-copy">{children}</p>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <section className="hero" id="top">
        <div className="shell hero-banner">
          <HeroImageRail />
        </div>
      </section>
      <HowItWorks />
      <section className="shell kwh-highlight">
        <span>Illustrative cumulative savings</span>
        <strong>38,294,968 kWh</strong>
      </section>
      <Platform embedded />
      <Buildings embedded />
      <CalculatorPage embedded />
      <RebatesPage embedded />
      <Contact embedded />
    </>
  );
}

function HeroImageRail() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveSlide(current => (current + 1) % heroSlides.length);
    }, heroSlideDelay);

    return () => window.clearTimeout(timer);
  }, [activeSlide]);

  const previousSlide = () => setActiveSlide(current => (current - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setActiveSlide(current => (current + 1) % heroSlides.length);

  return (
    <div className="hero-image-rail" aria-label="Helios service highlights">
      <div className="hero-image-track" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
        {heroSlides.map(([label, text, image], index) => (
          <article className="hero-image-card" key={`${label}-${index}`}>
            <img src={image} alt={label} />
            <div>
              <span>{label}</span>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
      <button className="hero-slider-arrow previous" type="button" onClick={previousSlide} aria-label="Previous image">‹</button>
      <button className="hero-slider-arrow next" type="button" onClick={nextSlide} aria-label="Next image">›</button>
      <div className="hero-slider-controls" aria-label="Select hero image">
        {heroSlides.map(([label], index) => (
          <button
            className={activeSlide === index ? 'active' : ''}
            type="button"
            onClick={() => setActiveSlide(index)}
            aria-label={`Show ${label}`}
            aria-current={activeSlide === index}
            key={label}
          />
        ))}
      </div>
    </div>
  );
}

function DataCard({ label, value, text }) {
  return <article className="data-card"><div className="data-label">{label}</div><div className="data-value">{value}</div><p>{text}</p><div className="data-line"><span /></div></article>;
}

function Metric({ value, label }) {
  return <article className="glass-card metric"><strong>{value}</strong><span>{label}</span></article>;
}

function HowItWorks() {
  return (
    <section className="shell how-section" id="about-us">
      <div className="how-copy">
        <div className="statement-pill"><span /> Energy auditing & optimization for buildings, industry, and infrastructure</div>
        <h2>Turning every kilowatt into a <span className="gradient-text">competitive, low-carbon advantage.</span></h2>
        <p>Helios Smart Energy Solutions Limited helps organizations cut 15-30% of avoidable energy use, reduce operating costs, and accelerate progress toward net-zero buildings and operations without compromising reliability or comfort.</p>
        <div className="statement-tags">
          <span>Cross-sector: commercial, industrial, campus, and infrastructure portfolios</span>
          <span>Typical payback: 2.5-4 years on bundled measures</span>
        </div>
      </div>
    </section>
  );
}

function Platform({ embedded = false }) {
  const [flippedService, setFlippedService] = useState(null);
  const services = [
    {
      number: '01',
      title: 'Energy Auditing & Diagnostics',
      summary: 'Deep energy insight for buildings and industry.',
      text: 'Identify where every kilowatt is going and which measures will deliver the strongest business case.',
      image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1000&q=80',
      details: [
        'Energy-use baseline review across utility data, schedules and operating patterns.',
        'HVAC, controls and building-system diagnostics to locate waste and performance drift.',
        'Prioritized opportunity list with savings logic, practical next steps and business-case inputs.'
      ]
    },
    {
      number: '02',
      title: 'Implementation & Technical Advisory',
      summary: 'From ideas on paper to projects in the field.',
      text: 'Protect the intent of each measure through design, tendering, construction and commissioning.',
      image: 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1000&q=80',
      details: [
        'Technical scope support so recommendations become clear, buildable project requirements.',
        'Vendor, tender and construction coordination to reduce execution risk.',
        'Commissioning and performance checks to confirm installed measures operate as intended.'
      ]
    },
    {
      number: '03',
      title: 'Energy Management & Net-Zero Planning',
      summary: 'Continuous optimization and decarbonization roadmaps.',
      text: 'Track savings, prevent drift and align upgrades with a credible net-zero trajectory.',
      image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80',
      details: [
        'Ongoing monitoring plans to maintain savings and catch operational drift early.',
        'Carbon and energy reporting support for leadership, compliance and sustainability goals.',
        'Roadmap planning that sequences low-carbon measures by cost, impact and operational readiness.'
      ]
    }
  ];
  return (
    <>
      <section className="shell services-intro" id={embedded ? 'platform' : undefined}>
        <span>Our services</span>
        <h1>Energy and sustainability services across the <span className="gradient-text">asset lifecycle.</span></h1>
        <p>From foundational energy audits to ongoing optimization and net-zero road-mapping, Helios supports you at every stage of planning, implementing and managing energy and carbon performance.</p>
      </section>
      {flippedService && <button className="service-flip-backdrop" type="button" aria-label="Close service details" onClick={() => setFlippedService(null)} />}
      <section className="shell service-grid">
        {services.map(service => (
          <button
            className={`service-card ${flippedService === service.title ? 'is-flipped is-centered' : ''}`}
            type="button"
            onClick={() => setFlippedService(flippedService === service.title ? null : service.title)}
            aria-pressed={flippedService === service.title}
            key={service.title}
          >
            <div className="service-card-inner">
              <div className="service-card-face service-card-front glass-card">
                <img src={service.image} alt="" />
                <div>
                  <span>{service.title}</span>
                  <h2>{service.summary}</h2>
                  <p>{service.text}</p>
                </div>
              </div>
              <div className="service-card-face service-card-back glass-card">
                <span>Service details</span>
                <h2>{service.title}</h2>
                <ul>{service.details.map(item => <li key={item}>{item}</li>)}</ul>
                <small>Click again to return to the front.</small>
              </div>
            </div>
          </button>
        ))}
      </section>
    </>
  );
}

function Technology() {
  return (
    <section className="shell tech-grid">
      <div className="tech-visual">
        <div className="tech-chip chip-a">Outdoor load<strong>18°C</strong></div>
        <div className="tech-chip chip-b">Occupied zones<strong>72%</strong></div>
        <div className="tech-chip chip-c">HVAC drift<strong>-12%</strong></div>
      </div>
      <div className="card-grid two">
        {[
          ['Weather-aware planning', 'Review outdoor conditions and pre-condition spaces more effectively before loads spike.'],
          ['Occupancy planning', 'Match ventilation, comfort and equipment operation to real building usage.'],
          ['Operational recommendations', 'Prepare control strategies designed to reduce energy use while protecting comfort.'],
          ['ESG-ready reporting', 'Translate performance into cost, carbon and sustainability metrics.']
        ].map(([title, text]) => <article className="glass-card feature-card" key={title}><h3>{title}</h3><p>{text}</p></article>)}
      </div>
    </section>
  );
}

function CalculatorPage({ embedded = false }) {
  const [values, setValues] = useState({ monthlyCost: 12000, buildingCount: 1, hvacShare: 45, savingsRate: 25 });
  const result = useMemo(() => {
    const monthlyHvacSpend = values.monthlyCost * values.buildingCount * Math.min(values.hvacShare / 100, 1);
    const monthlySavings = monthlyHvacSpend * Math.min(values.savingsRate / 100, 1);
    return { monthlySavings, annualSavings: monthlySavings * 12, annualHvacSpend: monthlyHvacSpend * 12 };
  }, [values]);
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const update = event => setValues({ ...values, [event.target.name]: Math.max(Number(event.target.value) || 0, 0) });

  return (
    <>
      <PageHero id={embedded ? 'calculator' : undefined} eyebrow="Energy savings calculator" title="Estimate potential annual" accent="HVAC savings.">Adjust the numbers to match your building or portfolio and see a planning estimate.</PageHero>
      <section className="shell calculator-card">
        <div className="calculator-form">
          <CalcInput label="Monthly energy cost" name="monthlyCost" value={values.monthlyCost} onChange={update} />
          <CalcInput label="Number of buildings" name="buildingCount" value={values.buildingCount} onChange={update} min="1" />
          <CalcInput label="HVAC share of energy use (%)" name="hvacShare" value={values.hvacShare} onChange={update} max="100" />
          <CalcInput label="Expected HVAC reduction (%)" name="savingsRate" value={values.savingsRate} onChange={update} max="100" />
        </div>
        <div className="calc-result">
          <span>Estimated annual savings</span>
          <strong>{money.format(result.annualSavings)}</strong>
          <div className="calc-result-grid">
            <div><b>{money.format(result.monthlySavings)}</b><span>Monthly savings</span></div>
            <div><b>{money.format(result.annualHvacSpend)}</b><span>Annual HVAC spend</span></div>
          </div>
          <p>Estimate only. Actual savings depend on building type, equipment, schedules, rates and operating conditions.</p>
        </div>
      </section>
    </>
  );
}

function CalcInput({ label, ...props }) {
  return <label className="field">{label}<input type="number" min="0" step="1" inputMode="decimal" {...props} /></label>;
}

function RebatesPage({ embedded = false }) {
  const [province, setProvince] = useState('');
  const program = rebatePrograms[province];
  return (
    <>
      <PageHero id={embedded ? 'rebates' : undefined} eyebrow="Canadian incentive finder" title="Check rebate paths" accent="by province.">Select a province or territory to see official starting points for building optimization, HVAC controls and energy management incentives.</PageHero>
      <section className="shell rebate-card">
        <div>
          <label className="field">Province or territory
            <select value={province} onChange={event => setProvince(event.target.value)}>
              <option value="">Select province or territory</option>
              {provinceOptions.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <div className="rebate-result">
          {!program ? <DefaultRebate /> : <Program program={program} />}
        </div>
      </section>
    </>
  );
}

function DefaultRebate() {
  return <><h2>Find the right incentive starting point.</h2><p>Select your province or territory to see official rebate and incentive programs.</p><Pills items={['Utility programs', 'Government incentives', 'Pre-approval checks']} /><p className="disclaimer">Programs change often. Confirm current eligibility with the official program administrator.</p></>;
}

function Program({ program }) {
  return <><h2>{program.headline}</h2><p>{program.summary}</p><Pills items={program.tags} /><ul>{program.bullets.map(item => <li key={item}>{item}</li>)}</ul><div className="rebate-links">{program.links.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener">{label}</a>)}</div><p className="disclaimer">Programs change and eligibility is not guaranteed. Confirm current rules before planning work.</p></>;
}

function Pills({ items }) {
  return <div className="pill-row">{items.map(item => <span key={item}>{item}</span>)}</div>;
}

function Buildings({ embedded = false }) {
  const [selectedProject, setSelectedProject] = useState(null);
  const projects = [
    {
      title: 'Multi-tenant residential portfolio - Bengaluru',
      context: 'Property management firm · Three towers · 630+ apartments',
      text: 'A property management company operating several high-rise residential towers engaged Helios to reduce common-area energy costs while maintaining comfort and service levels for residents.',
      metrics: [['Modeled annual savings', '₹1.2 crore'], ['Energy reduction', '22% kWh / year'], ['Simple payback', '3.1 years']],
      detail: 'Measures included optimization of chilled water plants, refined pumping and fan control strategies, LED retrofits, and schedules aligned with occupancy. The program reduced both energy and peak demand while improving comfort in common spaces.'
    },
    {
      title: 'Corporate office campus - Hyderabad',
      context: 'Global IT services client · 450,000 ft² office space',
      text: 'A technology firm needed a structured path to reduce energy use and improve resilience in a large office campus with high plug loads and strict comfort expectations.',
      metrics: [['Modeled annual savings', '₹90 lakh'], ['EUI improvement', '27% vs baseline'], ['Simple payback', '2.8 years']],
      detail: 'Key initiatives ranged from advanced control sequences for air-side systems to consolidation of server rooms, optimization of UPS loading, and refined lighting controls that tracked actual space utilization.'
    },
    {
      title: 'Regional shopping mall - Pune',
      context: 'Destination retail centre · Mixed anchor and small tenants',
      text: 'The owner of a large shopping mall needed to address rising energy costs and an upcoming capital cycle without disrupting tenant operations or visitor experience.',
      metrics: [['Modeled annual savings', '₹1.6 crore'], ['Demand reduction', '18% peak kW'], ['Simple payback', '3.6 years']],
      detail: 'Recommendations combined central plant retrofits, revised air-distribution strategies, improved tenant metering, and operating profiles tuned to daily and seasonal footfall. The result was a phased investment plan aligned with both operating needs and long-term decarbonization goals.'
    }
  ];
  return (
    <>
      <section className="shell projects-intro" id={embedded ? 'buildings' : undefined}>
        <span>Our projects</span>
        <h1>Sample engagements and <span className="gradient-text">typical outcomes.</span></h1>
        <p>The following examples, based on work delivered in India, illustrate the type of results Helios can help unlock. Each engagement is configured around real-world constraints on capital, downtime, tenant or production needs.</p>
      </section>
      <section className="shell project-grid">
        {projects.map(project => (
          <button className="glass-card project-card" type="button" onClick={() => setSelectedProject(project)} key={project.title}>
            <h2>{project.title}</h2>
            <span>{project.context}</span>
            <div className="project-metrics">
              {project.metrics.map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}
            </div>
            <small className="project-card-hint">Click to view engagement details</small>
          </button>
        ))}
      </section>
      {selectedProject && <ProjectDetail project={selectedProject} onClose={() => setSelectedProject(null)} />}
    </>
  );
}

function ProjectDetail({ project, onClose }) {
  return (
    <>
      <button className="service-flip-backdrop" type="button" aria-label="Close project details" onClick={onClose} />
      <section className="project-detail glass-card">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close project details">x</button>
        <span>Our projects</span>
        <h2>{project.title}</h2>
        <p>{project.context}</p>
        <p>{project.text}</p>
        <div className="project-metrics">
          {project.metrics.map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}
        </div>
        <p>{project.detail}</p>
      </section>
    </>
  );
}

function Contact({ embedded = false }) {
  const [status, setStatus] = useState('');
  const [statusType, setStatusType] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setSubmitting(true);
    setStatusType('');
    setStatus('Submitting your request...');
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(`${window.location.origin}/api/leads`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Submission failed');
      form.reset();
      setStatusType('success');
      setStatus('Thanks. Your request has been received.');
    } catch {
      setStatusType('error');
      setStatus('We could not submit the form from this page. Please refresh and try again, or email us.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      {!embedded && (
        <PageHero eyebrow="Start smarter building operations" title="Ready to see what can be" accent="optimized?">Share basic details about your portfolio. We will review your goals and suggest a practical next step.</PageHero>
      )}
      <section className="shell contact-wrap" id={embedded ? 'home-contact' : 'contact'}>
        <div className="glass-card contact-card">
          <h2>Talk to Helios</h2>
          <p>Tell us what you want to improve and we will follow up with a practical path for your building or portfolio.</p>
          <div className="contact-points">
            <span>Energy cost and HVAC performance</span>
            <span>Comfort, schedules and operating drift</span>
            <span>Carbon, rebates and reporting readiness</span>
          </div>
          <a className="btn btn-primary" href="mailto:info@helios.com?subject=Building%20Optimization%20Demo">Email us</a>
        </div>
        <form className="glass-card form-card" onSubmit={submit}>
          <label className="field">Name<input name="name" placeholder="Your name" required /></label>
          <label className="field">Work email<input name="email" type="email" placeholder="you@company.com" required /></label>
          <label className="field">Portfolio type<select name="portfolio"><option>Retail portfolio</option><option>Office / commercial</option><option>Campus / institutional</option><option>Industrial / mixed use</option></select></label>
          <label className="field">What do you want to optimize?<textarea name="message" placeholder="Energy cost, HVAC comfort, emissions, remote BMS operations..." /></label>
          <button className="btn btn-primary full" type="submit" disabled={submitting}>Request demo</button>
          <p className={`form-status ${statusType}`}>{status}</p>
        </form>
      </section>
    </>
  );
}

function Admin() {
  const [user, setUser] = useState(null);
  const [leads, setLeads] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [status, setStatus] = useState('Checking session...');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeAdminSection, setActiveAdminSection] = useState('leads');
  const navigate = useNavigate();

  useEffect(() => { checkSession(); }, []);

  async function checkSession() {
    const response = await fetch('/api/admin/me', { headers: apiHeaders });
    const data = await response.json();
    setUser(data.user);
    setStatus(data.user ? 'Loading leads...' : 'Log in to load leads.');
    if (data.user) {
      await loadLeads();
      if (data.user.role === 'admin') await loadEmployees(data.user);
    }
  }

  async function login(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError(false);
    setStatus('Logging in...');
    try {
      const response = await fetch('/api/admin/login', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(Object.fromEntries(new FormData(form).entries())) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to log in.');
      setUser(data.user);
      setActiveAdminSection('leads');
      form.reset();
      await loadLeads();
      if (data.user.role === 'admin') await loadEmployees(data.user);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST', headers: apiHeaders });
    setUser(null);
    setLeads([]);
    setEmployees([]);
    setActiveAdminSection('leads');
    setStatus('Logged out.');
  }

  async function loadLeads() {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/leads', { headers: apiHeaders });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to load leads.');
      setLeads(data.leads);
      setError(false);
      setStatus(`${data.leads.length} lead${data.leads.length === 1 ? '' : 's'} loaded.`);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteLead(lead) {
    if (user?.role !== 'admin') {
      setError(true);
      setStatus('Only admins can delete leads.');
      return;
    }

    const confirmed = window.confirm(`Delete lead from ${lead.name}? This cannot be undone.`);
    if (!confirmed) return;

    setBusy(true);
    setError(false);
    setStatus(`Deleting lead #${lead.id}...`);

    try {
      const response = await fetch(`/api/admin/leads/${lead.id}`, {
        method: 'DELETE',
        headers: apiHeaders
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || 'Unable to delete lead.');
      }

      setLeads(currentLeads => currentLeads.filter(item => item.id !== lead.id));
      setStatus(`Deleted lead #${lead.id}.`);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function loadEmployees(activeUser = user) {
    if (activeUser?.role !== 'admin') return;

    try {
      const response = await fetch('/api/admin/users', { headers: apiHeaders });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to load employees.');
      }

      setEmployees(data.users);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    }
  }

  async function addEmployee(event) {
    event.preventDefault();
    const form = event.currentTarget;

    setBusy(true);
    setError(false);
    setStatus('Adding employee...');

    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to add employee.');
      }

      setEmployees(currentEmployees => [data.user, ...currentEmployees]);
      form.reset();
      setStatus(`Added ${data.user.name} as ${data.user.role}.`);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function resetEmployeePassword(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    setBusy(true);
    setError(false);
    setStatus('Resetting password...');

    try {
      const response = await fetch(`/api/admin/users/${payload.userId}/reset-password`, {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({ password: payload.password })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Unable to reset password.');
      }

      form.reset();
      setStatus(`Password reset for ${data.user.name}.`);
    } catch (err) {
      setError(true);
      setStatus(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-page shell">
      <button className="text-link" type="button" onClick={() => navigate('/')}>Back to site</button>
      <div className="admin-head"><h1>Customer Leads</h1><p>View recent Helios contact form submissions.</p></div>
      <div className="glass-card admin-panel">
        {!user ? (
          <form className="login-form" onSubmit={login}>
            <label className="field">Admin email<input name="email" type="email" autoComplete="email" required /></label>
            <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>
            <button className="btn btn-primary" disabled={busy}>Log in</button>
          </form>
        ) : (
          <div className="admin-toolbar">
            <div className="user-pill">Signed in as {user.name} ({user.email}) · {user.role}</div>
            <div className="admin-actions">
              <a className="btn btn-primary" href="https://docs.google.com/spreadsheets/d/1-2aL7EgfmnMWNP-ftkECdXA6T8FR_uCxo3aRVhpUNk8/edit?gid=0#gid=0" target="_blank" rel="noopener">Potential Customers</a>
              <button className="btn btn-outline" type="button" onClick={loadLeads} disabled={busy}>Refresh leads</button>
              <button className="btn btn-outline" type="button" onClick={logout}>Log out</button>
            </div>
          </div>
        )}
        <p className={`form-status ${error ? 'error' : ''}`}>{status}</p>
        {user && (
          <>
            {user.role === 'admin' && (
              <div className="admin-section-tabs" role="tablist" aria-label="Admin sections">
                <button className={activeAdminSection === 'leads' ? 'active' : ''} type="button" onClick={() => setActiveAdminSection('leads')}>Leads list</button>
                <button className={activeAdminSection === 'employees' ? 'active' : ''} type="button" onClick={() => setActiveAdminSection('employees')}>Employees</button>
              </div>
            )}
            {(user.role !== 'admin' || activeAdminSection === 'leads') && (
              <LeadList leads={leads} onDelete={deleteLead} busy={busy} canDelete={user.role === 'admin'} />
            )}
            {user.role === 'admin' && activeAdminSection === 'employees' && (
              <EmployeeManager employees={employees} onSubmit={addEmployee} onResetPassword={resetEmployeePassword} busy={busy} />
            )}
          </>
        )}
      </div>
    </section>
  );
}

function EmployeeManager({ employees, onSubmit, onResetPassword, busy }) {
  return (
    <section className="employee-panel">
      <div className="employee-head">
        <div>
          <h2>Employees</h2>
          <p>Admins can add employees. Users can view leads only.</p>
        </div>
      </div>
      <form className="employee-form" onSubmit={onSubmit}>
        <label className="field">Name<input name="name" placeholder="Employee name" required /></label>
        <label className="field">Email<input name="email" type="email" placeholder="employee@company.com" required /></label>
        <label className="field">Role<select name="role" defaultValue="user"><option value="user">User</option><option value="admin">Admin</option></select></label>
        <label className="field">Temporary password<input name="password" type="password" placeholder="Minimum 8 characters" minLength="8" required /></label>
        <button className="btn btn-primary" type="submit" disabled={busy}>Add employee</button>
      </form>
      <form className="employee-form reset-form" onSubmit={onResetPassword}>
        <label className="field">Employee
          <select name="userId" required>
            <option value="">Select employee</option>
            {employees.map(employee => <option key={employee.id} value={employee.id}>{employee.name} ({employee.email})</option>)}
          </select>
        </label>
        <label className="field">New temporary password<input name="password" type="password" placeholder="Minimum 8 characters" minLength="8" required /></label>
        <button className="btn btn-outline" type="submit" disabled={busy || employees.length === 0}>Reset password</button>
      </form>
      <div className="employee-list">
        {employees.map(employee => (
          <div className="employee-row" key={employee.id}>
            <div>
              <strong>{employee.name}</strong>
              <span>{employee.email}</span>
            </div>
            <span className={`role-pill ${employee.role}`}>{employee.role}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function LeadList({ leads, onDelete, busy, canDelete }) {
  if (!leads.length) return <div className="empty">No leads found yet.</div>;
  return (
    <div className="lead-list">
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Portfolio</th><th>Message</th><th>Submitted</th>{canDelete && <th>Action</th>}</tr></thead>
        <tbody>{leads.map(lead => (
          <tr key={lead.id}>
            <td>{lead.id}</td>
            <td>{lead.name}</td>
            <td><a href={`mailto:${lead.email}`}>{lead.email}</a></td>
            <td>{lead.portfolio}</td>
            <td>{lead.message || '-'}</td>
            <td>{formatDate(lead.created_at)}</td>
            {canDelete && <td><button className="delete-button" type="button" onClick={() => onDelete(lead)} disabled={busy}>Delete</button></td>}
          </tr>
        ))}</tbody>
      </table>
      <div className="lead-cards">
        {leads.map(lead => (
          <article key={lead.id}>
            <strong>{lead.name}</strong>
            <a href={`mailto:${lead.email}`}>{lead.email}</a>
            <span>{lead.portfolio}</span>
            <p>{lead.message || '-'}</p>
            <small>{formatDate(lead.created_at)}</small>
            {canDelete && <button className="delete-button" type="button" onClick={() => onDelete(lead)} disabled={busy}>Delete lead</button>}
          </article>
        ))}
      </div>
    </div>
  );
}

function formatDate(value) {
  return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
}

function Footer() {
  return (
    <footer>
      <div className="shell footer-inner">
        <div>© {new Date().getFullYear()} Helios Building Optimization. All rights reserved.</div>
        <div className="footer-meta"><span>Building management · HVAC optimization · Sustainability reporting</span><NavLink className="staff-link" to="/admin" rel="nofollow">Staff sign in</NavLink></div>
      </div>
    </footer>
  );
}

export default function App() {
  return <Layout />;
}
