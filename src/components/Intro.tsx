import Image from "next/image";
import { Reveal } from "./Reveal";
import { LastPlayed } from "./LastPlayed";
import { GitHubActivity } from "./GitHubActivity";
import { SeattleTime } from "./SeattleTime";

const elsewhere = [
  { label: "GitHub", href: "https://github.com/angadsingharora" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/angadsingharora1" },
  { label: "Email", href: "mailto:angadsingharora@gmail.com" },
];

export function Intro() {
  return (
    <section className="mx-auto max-w-page px-6 pb-14 pt-10 sm:px-8 sm:pb-28 sm:pt-24">
      <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-start lg:gap-16">
        <div>
          {/* Below lg the headshot shrinks to an avatar beside the greeting,
              so the intro starts at the top of a phone screen. */}
          <Reveal className="flex items-center gap-4">
            <Image
              src="/headshot.png"
              alt="Angad Singh Arora"
              width={72}
              height={72}
              sizes="72px"
              priority
              className="h-[72px] w-[72px] shrink-0 rounded-sm object-cover saturate-[0.9] lg:hidden"
            />
            <h1 className="max-w-[13ch] text-[clamp(2.2rem,6.2vw,3.5rem)] font-normal leading-[1.07]">
              Hi, I&apos;m Angad.
            </h1>
          </Reveal>

          <div className="mt-8 max-w-prose space-y-4 text-[16.5px] leading-[1.7] text-muted">
            <Reveal delay={60}>
              <p>
                A working archive of software, experiments, and occasionally
                overbuilt ideas.
              </p>
            </Reveal>
            <Reveal delay={100}>
              <p>
                I study computer science at the University of Washington, and build
                across research, startups, and hackathons.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <SeattleTime />
            </Reveal>
          </div>

          <Reveal delay={140}>
            <p className="mt-8 font-mono text-[11.5px] uppercase tracking-[0.14em] text-faint">
              Seattle · San Francisco · UW CS &amp; Entrepreneurship
            </p>
          </Reveal>

          <Reveal delay={180}>
            <ul className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
              {elsewhere.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="tap text-muted underline decoration-rule underline-offset-4 transition-colors hover:text-ink hover:decoration-accent"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Headshot and widget share one column width so their edges line up. */}
        <Reveal delay={80} className="-mt-4 grid gap-x-8 sm:grid-cols-2 lg:mt-0 lg:block lg:w-[224px]">
          <Image
            src="/headshot.png"
            alt=""
            width={224}
            height={224}
            priority
            className="hidden aspect-square w-full rounded-sm object-cover saturate-[0.9] transition-[filter] duration-300 hover:saturate-100 lg:block"
          />
          <LastPlayed />
          <GitHubActivity />
        </Reveal>
      </div>
    </section>
  );
}
