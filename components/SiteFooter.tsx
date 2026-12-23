const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/shahin-sheikh-9999a6204/" },
  { label: "Email", href: "mailto:shahin.sheikh1337@proton.me" },
  { label: "GitHub", href: "https://github.com/AstroKabutar" },
  { label: "Medium", href: "https://medium.com/@shahin.sheikh1337" },
  { label: "Dev.to", href: "https://dev.to/shahin1337" },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      {socials.map((s) =>
        s.href.startsWith("mailto:") ? (
          <a key={s.label} href={s.href}>{s.label}</a>
        ) : (
          <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
        ),
      )}
    </footer>
  );
}
