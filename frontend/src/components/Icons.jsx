const Base = ({ children, size = 20, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{children}</svg>
);

export const SearchIcon = (props) => <Base {...props}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8" /></Base>;
export const UserIcon = (props) => <Base {...props}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></Base>;
export const BagIcon = (props) => <Base {...props}><path d="M5 8h14l-1 13H6L5 8Z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></Base>;
export const MenuIcon = (props) => <Base {...props}><path d="M4 7h16M4 12h16M4 17h16" /></Base>;
export const CloseIcon = (props) => <Base {...props}><path d="m6 6 12 12M18 6 6 18" /></Base>;
export const ArrowIcon = (props) => <Base {...props}><path d="M5 12h14M14 7l5 5-5 5" /></Base>;
export const ChevronIcon = (props) => <Base {...props}><path d="m8 10 4 4 4-4" /></Base>;
export const MinusIcon = (props) => <Base {...props}><path d="M5 12h14" /></Base>;
export const PlusIcon = (props) => <Base {...props}><path d="M12 5v14M5 12h14" /></Base>;
export const TrashIcon = (props) => <Base {...props}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></Base>;
export const CheckIcon = (props) => <Base {...props}><path d="m5 12 4 4L19 6" /></Base>;
export const PackageIcon = (props) => <Base {...props}><path d="m3 7 9 5 9-5-9-5-9 5Z" /><path d="m3 7 9 5v10l9-5V7M7.5 4.5l9 5" /></Base>;
export const GridIcon = (props) => <Base {...props}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></Base>;
export const TagIcon = (props) => <Base {...props}><path d="M20 13 13 20 4 11V4h7l9 9Z" /><circle cx="8.5" cy="8.5" r="1" /></Base>;
export const EditIcon = (props) => <Base {...props}><path d="m4 20 4.5-1 10-10a2 2 0 0 0-3-3l-10 10L4 20Z" /><path d="m13.5 7.5 3 3" /></Base>;
export const LogoutIcon = (props) => <Base {...props}><path d="M10 17l5-5-5-5M15 12H3M15 4h5v16h-5" /></Base>;
export const EyeIcon = (props) => <Base {...props}><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></Base>;
export const ShieldIcon = (props) => <Base {...props}><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-5" /></Base>;
export const TruckIcon = (props) => <Base {...props}><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z" /><circle cx="7" cy="18" r="2" /><circle cx="18" cy="18" r="2" /></Base>;
export const RefreshIcon = (props) => <Base {...props}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6.1 9a7 7 0 0 1 11.7-2L20 12M4 12l2.2 5a7 7 0 0 0 11.7-2" /></Base>;
