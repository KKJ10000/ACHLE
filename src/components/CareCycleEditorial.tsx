import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowRight, CheckCircle2, PackageCheck, Shirt, Sparkles, Truck, RotateCcw } from 'lucide-react';

const scenes = [
  {
    index: 1,
    label: 'Discover & reserve',
    status: 'Booking confirmed',
    heading: 'Find the piece. Reserve the moment.',
    body: 'Choose from individual wardrobes, partner boutiques or verified sellers. Select your dates and fulfilment preference. The garment is reserved in real time against the booking.',
    image: 'https://images.pexels.com/photos/6567607/pexels-photo-6567607.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Person browsing garments in a well-lit boutique',
    icon: Shirt,
    accentColor: '#d7f34a',
    cardNote: 'Garment reserved from owner wardrobe.',
  },
  {
    index: 2,
    label: 'Owner handover',
    status: 'Collected from owner',
    heading: 'From their wardrobe. Into our hands.',
    body: 'An authorised Achlé collection executive collects the garment from the owner. The handover is scanned, timestamped and recorded against the booking before it leaves.',
    image: 'https://images.pexels.com/photos/6567570/pexels-photo-6567570.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Delivery executive collecting a garment bag from a home doorstep',
    icon: PackageCheck,
    accentColor: '#f17b68',
    cardNote: 'QR scan confirms owner handover.',
  },
  {
    index: 3,
    label: 'Care centre',
    status: 'Cleaning & inspection',
    heading: 'Cleaned. Inspected. Ready.',
    body: 'Every garment passes through Achlé\'s care centre for a condition inspection, fabric-appropriate cleaning and a final quality check before it travels further. Nothing is dispatched until it passes.',
    image: 'https://images.pexels.com/photos/4107110/pexels-photo-4107110.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Care staff steaming and inspecting a garment under bright light',
    icon: Sparkles,
    accentColor: '#cfe5ed',
    cardNote: 'Care stage recorded by certified staff.',
  },
  {
    index: 4,
    label: 'QR verified handover',
    status: 'Quality approved',
    heading: 'Every scan is a commitment.',
    body: 'Each garment carries an opaque platform ID, never personal data. Scanning links the garment to its active booking, verifies the operator\'s authority and records the custody event with a timestamp.',
    image: 'https://images.pexels.com/photos/6214476/pexels-photo-6214476.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Operator scanning a QR label on a garment bag before dispatch',
    icon: CheckCircle2,
    accentColor: '#d7f34a',
    cardNote: 'QR identity linked — dispatch authorised.',
  },
  {
    index: 5,
    label: 'Delivery to renter',
    status: 'Out for delivery',
    heading: 'Your look. On its way.',
    body: 'A verified delivery executive carries the garment to the renter. The delivery is scanned on handover and the renter\'s booking updates to active immediately.',
    image: 'https://images.pexels.com/photos/7363100/pexels-photo-7363100.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Delivery person handing a garment bag to a smiling customer at the door',
    icon: Truck,
    accentColor: '#f17b68',
    cardNote: 'Delivery confirmed. Rental period begins.',
  },
  {
    index: 6,
    label: 'Return & recirculation',
    status: 'Available again',
    heading: 'Good clothes keep going.',
    body: 'The garment returns through the same care cycle — collected, inspected and cleaned. It becomes available again only after all checks pass. The story loops, not ends.',
    image: 'https://images.pexels.com/photos/6567384/pexels-photo-6567384.jpeg?auto=compress&cs=tinysrgb&w=1400',
    imageAlt: 'Garment steamed and folded neatly, ready to begin its next rental',
    icon: RotateCcw,
    accentColor: '#cfe5ed',
    cardNote: 'Garment cleared. Back in the wardrobe.',
  },
];

function QRGrid() {
  const cells = 7;
  return (
    <div className="qr-grid-visual" aria-hidden="true">
      {Array.from({ length: cells * cells }).map((_, i) => {
        const row = Math.floor(i / cells);
        const col = i % cells;
        const cornerBlock =
          (row < 2 && col < 2) ||
          (row < 2 && col >= cells - 2) ||
          (row >= cells - 2 && col < 2);
        const filled = cornerBlock || Math.random() > 0.52;
        return <div key={i} className={`qr-cell ${filled ? 'qr-cell--filled' : ''}`} />;
      })}
    </div>
  );
}

function TrackingCard({ scene }: { scene: typeof scenes[0] }) {
  const Icon = scene.icon;
  return (
    <div className="care-tracking-card">
      <div className="care-tracking-card__icon" style={{ backgroundColor: scene.accentColor }}>
        <Icon size={22} color="#1c1c1a" />
      </div>
      <div className="care-tracking-card__body">
        <p className="care-tracking-card__status">{scene.status}</p>
        <p className="care-tracking-card__note">{scene.cardNote}</p>
        {scene.index === 4 && (
          <div className="care-tracking-card__qr">
            <QRGrid />
            <p className="care-tracking-card__qr-note">Platform ID · No personal data</p>
          </div>
        )}
        <div className="care-tracking-card__dots">
          {scenes.map((s) => (
            <span
              key={s.index}
              className={`dot ${s.index === scene.index ? 'dot--active' : ''} ${s.index < scene.index ? 'dot--done' : ''}`}
              style={s.index === scene.index ? { backgroundColor: scene.accentColor } : {}}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

type SceneRowProps = {
  scene: typeof scenes[0];
  isEven: boolean;
};

function SceneRow({ scene, isEven }: SceneRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const prefersReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.unobserve(el); } }, { threshold: 0.18 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`care-scene ${visible || prefersReduced ? 'care-scene--visible' : ''} ${isEven ? 'care-scene--reverse' : ''}`}
    >
      <div className="care-scene__image-wrap">
        <img src={scene.image} alt={scene.imageAlt} className="care-scene__image" loading="lazy" />
        <div className="care-scene__image-overlay" style={{ '--accent': scene.accentColor } as CSSProperties} />
        <div className="care-scene__index-badge">{String(scene.index).padStart(2, '0')}</div>
      </div>
      <div className="care-scene__copy">
        <p className="care-scene__eyebrow" style={{ color: scene.accentColor }}>
          {scene.label}
        </p>
        <h3 className="care-scene__heading">{scene.heading}</h3>
        <p className="care-scene__body">{scene.body}</p>
        <TrackingCard scene={scene} />
      </div>
    </div>
  );
}

export function CareCycleEditorial() {
  const routeRef = useRef<SVGPathElement>(null);
  const [dashOffset, setDashOffset] = useState(1000);

  useEffect(() => {
    const el = routeRef.current;
    if (!el) return;
    const length = el.getTotalLength();
    el.style.strokeDasharray = String(length);
    el.style.strokeDashoffset = String(length);
    setDashOffset(length);

    const onScroll = () => {
      const section = el.closest('section');
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / total, 0), 1);
      el.style.strokeDashoffset = String(length * (1 - progress));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  void dashOffset;

  return (
    <section id="care-cycle" className="care-cycle-section">
      <div className="care-cycle-section__intro">
        <p className="eyebrow mb-6" style={{ color: '#d7f34a' }}>07 / The Achlé Care Cycle</p>
        <h2 className="care-cycle-section__title">
          Good clothes deserve<br />
          <em className="font-serif font-normal">a better journey.</em>
        </h2>
        <p className="care-cycle-section__subtitle">
          From someone's wardrobe to your next great look, every rental moves through a thoughtful cycle of collection, care and return.
        </p>
        <div className="care-cycle-section__route-line" aria-hidden="true">
          <svg viewBox="0 0 800 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path
              ref={routeRef}
              d="M0 60 C100 20 150 100 200 60 C250 20 300 100 350 60 C400 20 450 100 500 60 C550 20 600 100 650 60 C700 20 750 40 800 60"
              stroke="#d7f34a"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <circle cx="0" cy="60" r="4" fill="#d7f34a" />
            <circle cx="800" cy="60" r="4" fill="#d7f34a" />
          </svg>
        </div>
      </div>

      <div className="care-cycle-section__scenes">
        {scenes.map((scene, i) => (
          <SceneRow key={scene.index} scene={scene} isEven={i % 2 === 1} />
        ))}
      </div>

      <div className="care-cycle-section__cta">
        <p className="text-[#b0aea6] text-sm mb-8 max-w-[480px] text-center mx-auto leading-7">
          Every transition is recorded in Achlé's secure backend. The timeline shown on your tracking page reflects these real events — not estimates.
        </p>
        <a href="#list" className="primary-button lime">
          List a garment <ArrowRight size={16} />
        </a>
      </div>
    </section>
  );
}
