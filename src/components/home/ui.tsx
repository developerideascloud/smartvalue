import type { ReactNode } from "react";
import { Icon } from "../Icon";

/** Heading text that rises out of a mask when its section arrives. */
export const Mask = ({ children }: { children: ReactNode }) => <span className="mask"><span className="mask-line" data-line>{children}</span></span>;
export const Arrow = ({ className = "inline-grid" }: { className?: string }) => <span aria-hidden="true" className={`arrow ${className}`}><Icon name="right" size={18} /><Icon name="right" size={18} /></span>;
