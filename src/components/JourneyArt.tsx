import type { ReactNode } from "react";

/** Line drawings for the four Smart Opportunity stages. */
export const ART: Record<string, ReactNode> = {
  strategy: <>
    <path d="M70 118 150 78l80 40-80 40zM70 118v92l80 40v-92M230 118v92l-80 40" /><path d="M110 98l80 40v34" />
    <g className="gold"><path d="M262 88h62l26 26-26 26h-62z" /><circle cx="322" cy="114" r="6" /><path d="M276 107h28M276 121h18" /></g>
  </>,
  associate: <>
    <rect x="76" y="70" width="248" height="164" rx="10" /><circle cx="138" cy="132" r="24" /><path d="M100 200c4-24 18-34 38-34s34 10 38 34" /><path d="M176 70V50h48v20" />
    <g className="gold"><path d="M206 120h88M206 146h88M206 172h52" /><path d="m268 196 12 12 24-26" /></g>
  </>,
  incentives: <>
    <path d="M60 236h280" /><path d="M88 236v-44h48v44M160 236v-76h48v76M232 236V122h48v114" /><path d="M88 192l12-10h48l-12 10M160 160l12-10h48l-12 10M232 122l12-10h48l-12 10M148 182v54M220 150v86M292 112v124" />
    <g className="gold"><circle cx="112" cy="146" r="17" /><circle cx="184" cy="112" r="17" /><circle cx="258" cy="74" r="17" /><path d="M106 141h12M106 146h12M109 141c7 0 7 9 0 9l7 6M178 107h12M178 112h12M181 107c7 0 7 9 0 9l7 6M252 69h12M252 74h12M255 69c7 0 7 9 0 9l7 6" /></g>
  </>,
  rewards: <>
    <path d="M150 52h100l-22 74h-56zM176 52l12 74M224 52l-12 74" />
    <g className="gold"><circle cx="200" cy="182" r="54" /><circle cx="200" cy="182" r="42" /><path d="m200 154 9 18 20 3-14.500 14 3.500 20-18-9.500-18 9.500 3.500-20-14.500-14 20-3z" /></g>
  </>,
};
