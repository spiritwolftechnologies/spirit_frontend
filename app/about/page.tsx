import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import Logo from '@/components/Logo';
import Mark from '@/components/Mark';

export const metadata: Metadata = { title: 'About us' };

type Leader = {
  role: string;
  src: string;
  w: number;
  h: number;
  alt: string;
  name?: string;
  org?: string;
  bio?: string;
  linkedin?: string;
};

const leaders: Leader[] = [
  {
    role: 'Founder & Chief Executive Officer (CEO)',
    org: 'SpiritWolf Technologies',
    name: 'Sagnik Dutta',
    src: '/team/founder-ceo.jpg',
    w: 606,
    h: 672,
    alt: 'Portrait of Sagnik Dutta, Founder and CEO of SpiritWolf Technologies',
    bio: 'Leading corporate strategy, business development, organisational direction, and strategic execution. Entrepreneur and business strategist focused on building scalable ventures, driving innovation, and translating complex market challenges into sustainable business opportunities. I operate across business intelligence, strategic planning, technology-led innovation, and organisational leadership, aligning people, resources, and long-term vision to create measurable business impact.',
    linkedin: 'https://www.linkedin.com/in/sagnik-dutta-33a042412',
  },
  {
    role: 'Chief Operating Officer (COO)',
    name: 'M. Niranjan Reddy',
    src: '/team/coo.jpg',
    w: 534,
    h: 630,
    alt: 'Portrait of M. Niranjan Reddy, Chief Operating Officer of ATLAS',
    bio: 'Drives day-to-day operations, execution, and customer success. Multidisciplinary problem solver uniting software engineering, data analytics, and operations management. I step into complex environments from day one or mid stream to build scalable solutions and deliver on deadline.',
    linkedin: 'https://www.linkedin.com/in/niranjan-reddy-20a813251',
  },
  {
    role: 'AI/ML Engineer',
    name: 'Harshit Sai S',
    src: '/team/ai-ml-engineer.jpg',
    w: 800,
    h: 800,
    alt: 'Portrait of Harshit Sai S, AI/ML Engineer at ATLAS',
    bio: 'Pursuing Computer Science and Engineering (CSE) at Nitte Meenakshi Institute of Technology. Passionate about Artificial Intelligence, Machine Learning, and developing intelligent solutions. Interested in building innovative AI-powered applications and exploring emerging technologies.',
    linkedin: 'https://www.linkedin.com/in/harshit-sai-s-88229935b/',
  },
  {
    role: 'Technical Co-Founder & Chief Technology Officer (CTO)',
    org: 'SpiritWolf Technologies',
    name: 'Sai Prasad',
    src: '/team/cto.jpg',
    w: 800,
    h: 1000,
    alt: 'Portrait of Sai Prasad, Technical Co-Founder and CTO of SpiritWolf Technologies',
    bio: 'I serve as the Technical Co-Founder & Chief Technology Officer (CTO) at SpiritWolf Technologies, where I lead the company\u2019s technical vision, product engineering, and technology strategy. I focus on transforming ideas into scalable, reliable, and impactful technology solutions. My responsibilities include overseeing software architecture and system design, leading product development, evaluating emerging technologies, and driving engineering execution. I work across full-stack development, AI-driven solutions, system architecture, and technical innovation, ensuring that our products are built with scalability, performance, and long-term sustainability in mind.',
    linkedin: 'https://www.linkedin.com/in/sai-prasad-50b70736a',
  },
  {
    role: 'Technical Co-Founder and Product Engineer',
    name: 'Meet Shah',
    src: '/team/product-engineer.jpg',
    w: 800,
    h: 1067,
    alt: 'Portrait of Meet Shah, Technical Co-Founder and Product Engineer of ATLAS',
    bio: 'Leading product engineering, technical strategy, architecture, and engineering execution. Focused on building scalable products, driving innovation, and translating complex market challenges into sustainable technology-led business opportunities. I operate across product design, system architecture, technology-led innovation, and engineering leadership, aligning people, tools, and long-term vision to ship products that create measurable business impact.',
    linkedin: 'https://www.linkedin.com/in/meet-shah-0384891a7',
  },
  {
    role: 'Strategy and Business Analysis Associate',
    org: 'SpiritWolf Technologies',
    name: 'Ruth',
    src: '/team/strategy-analyst.jpg',
    w: 800,
    h: 1073,
    alt: 'Portrait of Ruth, Strategy and Business Analysis Associate at SpiritWolf Technologies',
    bio: 'I support business growth and strategic decision-making through research, competitive intelligence, and market analysis. My responsibilities include conducting competitor research, analyzing industry trends, identifying market gaps and business opportunities, evaluating competitors\u2019 products and strategies, and developing actionable recommendations to strengthen the company\u2019s market positioning. I also prepare research reports, organize findings, and provide strategic insights to support product development and business growth.',
    linkedin: 'https://www.linkedin.com/in/omobolanle-oboikino-8438a415b',
  },
];

const values = [
  ['01', 'Curiosity', 'We ask better questions first, then build the answers.'],
  ['02', 'Craft', 'Details matter. We sweat the small things so you don’t have to.'],
  ['03', 'Integrity', 'We say what we do and do what we say, especially with your data.'],
  ['04', 'Teamwork', 'The best ideas come from many voices, shared openly.'],
];

const wrap = 'mx-auto max-w-[1040px] px-5 py-12 min-[761px]:px-6 min-[761px]:py-[72px]';
const wrapTight = wrap + ' pt-0 min-[761px]:pt-0';
const h2 = 'mb-5 text-[clamp(26px,3.4vw,36px)] font-bold leading-[1.15] tracking-[-.025em]';
const card = 'rounded-[14px] border border-line bg-surface p-6';
const cardNum = 'mb-3 text-sm font-bold tracking-[.08em] text-accent-fg';
const ctaBtn =
  'inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-[10px] border px-4 py-[9px] text-[15px] font-semibold no-underline';

export default function About() {
  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="relative overflow-hidden bg-brand px-5 pb-[72px] pt-5 text-brand-fg min-[761px]:px-12 min-[761px]:pb-[104px] min-[761px]:pt-6">
        <nav aria-label="About page" className="relative z-[1] flex items-center justify-between gap-4">
          <Logo className="w-[150px]" />
          <Link className={ctaBtn + ' border-line bg-surface text-ink hover:border-muted'} href="/login">Log in</Link>
        </nav>
        <div className="relative z-[1] mt-14 max-w-[760px] min-[761px]:mt-[88px]">
          <p className="mb-4 text-[13px] font-bold uppercase tracking-[.12em] text-accent">About us</p>
          <h1 className="mb-6 text-[clamp(38px,6vw,68px)] font-bold leading-[1.02] tracking-[-.035em]">
            Technology built with instinct and care.
          </h1>
          <p className="max-w-[56ch] text-[clamp(17px,2vw,21px)] text-brand-soft">
            ATLAS designs and builds software that is calm to use, honest about what it does, and made to last.
          </p>
        </div>
        <Mark className="-bottom-[140px] -right-[120px] w-[520px] opacity-[.12]" />
      </header>

      <main>
        <section className={wrap}>
          <div className="grid items-start gap-12 min-[761px]:grid-cols-[1fr_1.3fr]">
            <h2 className={h2}>About SpiritWolf Technologies</h2>
            <div className="[&_p]:mb-4 [&_p]:text-[17px] [&_p]:text-muted">
              <p>SpiritWolf Technologies is an AI based technology company focused on building intelligent solutions that help businesses navigate complexity, make better decisions, and unlock new opportunities.</p>
              <p>We operate at the intersection of Artificial Intelligence, Business Intelligence, Strategic Innovation, and Technology. Our approach combines advanced technology with business-oriented thinking to develop solutions that address real-world challenges and create measurable value.</p>
              <p>Through intelligent platforms, technology solutions, and strategic business services, we aim to empower entrepreneurs, startups, and established organizations with the clarity, capabilities, and intelligence needed to move forward with confidence.</p>
              <p>Our vision extends beyond building technology. We believe in rethinking how businesses operate, compete, innovate, and grow.</p>
              <p>With a commitment to continuous innovation, practical intelligence, and purposeful execution, SpiritWolf Technologies is building solutions for a more informed, connected, and intelligent business landscape.</p>
            </div>
          </div>
        </section>

        <section className={wrapTight}>
          <div className="grid gap-4 min-[761px]:grid-cols-2">
            <div className={card + ' p-8'}>
              <div className={cardNum}>MISSION</div>
              <h3 className="mb-2.5 text-[22px] font-bold">Make good technology the default.</h3>
              <p className="text-[15px] text-muted">We build tools that are simple to use, dependable under pressure, and respectful of people’s time and data.</p>
            </div>
            <div className={card + ' p-8'}>
              <div className={cardNum}>VISION</div>
              <h3 className="mb-2.5 text-[22px] font-bold">A future that feels human.</h3>
              <p className="text-[15px] text-muted">We imagine technology that adapts to people, not the other way around, and that earns trust every day.</p>
            </div>
          </div>
        </section>

        <section className={wrapTight}>
          <h2 className={h2}>What we value</h2>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
            {values.map(([n, title, text]) => (
              <div className={card} key={n}>
                <div className={cardNum}>{n}</div>
                <h3 className="mb-2 text-[19px] font-bold">{title}</h3>
                <p className="text-[15px] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={wrapTight}>
          <h2 className={h2}>Leadership</h2>
          <p className="-mt-1 mb-7 max-w-[56ch] text-[17px] text-muted">
            ATLAS is led by a small team that sets the direction for everything we build and stays close to the work.
          </p>
          <div className="flex flex-wrap items-stretch justify-center gap-6">
            {leaders.map((l) => (
              <figure
                key={l.src}
                className="m-0 shrink-0 grow-0 basis-[220px] overflow-hidden rounded-2xl border border-line bg-surface max-[760px]:max-w-[340px] max-[760px]:basis-full"
              >
                <Image className="block aspect-[4/5] h-auto w-full object-cover object-top" src={l.src} alt={l.alt} width={l.w} height={l.h} />
                <figcaption className="px-5 py-4">
                  {l.name && <b className="block text-lg">{l.name}</b>}
                  <b className={l.name ? 'block text-[15px] font-semibold' : 'block text-lg'}>{l.role}</b>
                  <span className="text-sm text-muted">{l.org ?? 'ATLAS'}</span>
                  {l.bio && <p className="mt-3 text-[13px] leading-[1.5] text-muted">{l.bio}</p>}
                  {l.linkedin && (
                    <a
                      className="mt-3 inline-block text-sm font-semibold text-ink underline underline-offset-2 hover:text-muted"
                      href={l.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${l.name ?? l.role} on LinkedIn (opens in a new tab)`}
                    >
                      LinkedIn
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section className={wrapTight}>
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[20px] bg-brand p-8 px-6 text-brand-fg min-[761px]:p-12">
            <div>
              <h2 className={h2 + ' mb-2'}>Ready to get started?</h2>
              <p className="text-brand-soft">Log in to your workspace or create a new account in under a minute.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link className={ctaBtn + ' border-line bg-surface text-ink hover:border-muted'} href="/login">Log in</Link>
              <Link className={ctaBtn + ' border-accent bg-accent text-accent-fg'} href="/signup">Create account</Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-line p-6 text-center text-sm text-muted">© ATLAS. All rights reserved.</footer>
    </div>
  );
}
