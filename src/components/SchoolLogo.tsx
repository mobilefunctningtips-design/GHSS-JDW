import { useState } from 'react';
import { Shield } from 'lucide-react';
import { SCHOOL_IMAGES } from '../lib/types';

export function SchoolLogo({ size = 40 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-lg bg-[#0B1F3A] border border-[#C89B2B]/60 flex items-center justify-center shrink-0 text-[#DFB74E]"
        aria-label="GHBS Crest"
      >
        <Shield className="w-1/2 h-1/2" />
      </div>
    );
  }
  return (
    <img
      src={SCHOOL_IMAGES.crest}
      alt="Government Higher Boys Secondary School Jamal Din Wali Crest"
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      style={{ width: size, height: size }}
      className="rounded-lg object-cover shrink-0 border border-[#C89B2B]/30"
    />
  );
}
