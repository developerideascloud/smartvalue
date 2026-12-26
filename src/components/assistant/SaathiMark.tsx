/** A speech bubble that holds a sprout: someone to talk to, from a company that grows things. */
export const SaathiMark = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true" className="saathi-mark">
    <path d="M20 4.500c9 0 15.500 5.900 15.500 13.700S29 32 20 32c-1.700 0-3.300-.2-4.800-.6L8 35.500l1.300-6.900C6.300 26.100 4.500 22.400 4.500 18.200 4.500 10.400 11 4.500 20 4.500Z" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round" />
    <path d="M20 26v-8.500" stroke="#c5a46d" strokeWidth="1.800" strokeLinecap="round" />
    <path className="leaf-l" d="M20 20.500c-5.200.4-8.300-2.200-8.600-7 5.300-.3 8.500 2.200 8.600 7Z" fill="#c5a46d" />
    <path className="leaf-r" d="M20 17.500c-.2-4.400 2.600-7.300 8.200-7.700.2 5.200-2.800 8-8.200 7.700Z" fill="currentColor" />
  </svg>
);
