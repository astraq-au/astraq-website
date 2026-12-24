import "./HeaderLogo.css";

export default function HeaderLogo({ href }: { href: string }) {
  return (
    <a href={href} className="nav-logo">
      <img src="/astraq-logo.png" alt="ASTRAQ" width="666" height="375" />
    </a>
  );
}
