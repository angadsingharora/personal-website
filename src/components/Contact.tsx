import { Reveal } from "./Reveal";
import { Section } from "./Section";

/* Icons are single 24x24 paths, filled with the current text colour. */
const socials = [
  {
    label: "GitHub",
    href: "https://github.com/angadsingharora",
    icon: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/angadsingharora1",
    icon: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    label: "X",
    href: "https://x.com/_Angad__",
    icon: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/angad._arora",
    icon: "M7 0h10a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7zm0 2.2A4.800 4.800 0 0 0 2.200 7v10A4.800 4.800 0 0 0 7 21.800h10a4.800 4.800 0 0 0 4.800-4.800V7A4.800 4.800 0 0 0 17 2.200zM12 5.840a6.160 6.160 0 1 1 0 12.320 6.160 6.160 0 0 1 0-12.320zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM18.400 4.160a1.440 1.440 0 1 1 0 2.880 1.440 1.440 0 0 1 0-2.880z",
  },
  {
    label: "Email",
    href: "mailto:angadsingharora@gmail.com",
    icon: "M2 4h20a2 2 0 0 1 2 2v.4l-12 7.2L0 6.4V6a2 2 0 0 1 2-2zm-2 4.7 12 7.2 12-7.2V18a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V8.700z",
  },
];

export function Contact() {
  return (
    <Section id="contact" label="Contact">
      <Reveal>
        <p className="max-w-prose text-[16.5px] leading-[1.7] text-muted">
          Open to internships, side projects, and arguments about ideas. I read
          everything that comes in, and I answer.
        </p>
      </Reveal>

      <Reveal delay={60}>
        <a
          href="mailto:angadsingharora@gmail.com"
          className="mt-6 inline-block max-w-full font-serif [overflow-wrap:anywhere] text-[clamp(1.35rem,3.6vw,1.9rem)] text-ink underline decoration-accent/35 underline-offset-[6px] transition-colors hover:decoration-accent"
        >
          angadsingharora@gmail.com
        </a>
      </Reveal>

      <Reveal delay={100}>
        <ul className="-ml-2.5 mt-6 flex flex-wrap gap-1">
          {socials.map((social) => (
            <li key={social.label}>
              <a
                href={social.href}
                target={social.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
                className="flex h-11 w-11 items-center justify-center text-muted transition-colors hover:text-accent"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-5 w-5">
                  <path fillRule="evenodd" d={social.icon} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </Reveal>
    </Section>
  );
}
