"use client";

type Partner = {
  name: string;
  brandColor: string;
  initials: string;
};

function PartnerLogo({ partner }: { partner: Partner }) {
  return (
    <div className="partner-logo-item">
      <div
        className="partner-logo-mark"
        style={{ "--brand": partner.brandColor } as React.CSSProperties}
      >
        <div className="partner-logo-icon-circle">
          <span className="partner-logo-initials">{partner.initials}</span>
        </div>
        <span className="partner-logo-name">{partner.name}</span>
      </div>
    </div>
  );
}

type Props = {
  partners: Partner[];
};

export function TrustedPartners({ partners }: Props) {
  const doubled = [...partners, ...partners];

  return (
    <div className="partners-marquee-wrapper">
      <div className="partners-marquee-track">
        {doubled.map((partner, idx) => (
          <PartnerLogo key={`${partner.name}-${idx}`} partner={partner} />
        ))}
      </div>
    </div>
  );
}
