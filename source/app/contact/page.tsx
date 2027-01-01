import type { Metadata } from "next";
import { route } from "../../lib/projects";
import Cursor from "../../components/home/Cursor";

export const metadata: Metadata = {
  title: "Contact · Sheikh Robin Emon",
  description:
    "Contact Sheikh Robin Emon about product design, UX and front-end roles.",
};

const channels = [
  {
    title: "Email",
    value: "robinemon13@gmail.com",
    href: "mailto:robinemon13@gmail.com",
  },
  {
    title: "LinkedIn",
    value: "Sheikh Robin Emon",
    href: "https://www.linkedin.com/in/sheikh-robin-emon-2807a1146",
  },
  {
    title: "GitHub",
    value: "SheikhRobinEmon-USF",
    href: "https://github.com/SheikhRobinEmon-USF",
  },
];

export default function Contact() {
  return (
    <main id="main" className="profile-page contact-page">
      <Cursor />
      <header className="profile-nav">
        <a href={route("/")}>← Selected work</a>
        <a href={route("/about/")}>About</a>
      </header>
      <section className="profile-layout">
        <div>
          <p className="eyebrow">Tampa, Florida</p>
          <h1>
            Get in <em>touch.</em>
          </h1>
          <p>
            I&rsquo;m open to roles in product design, UX and front-end
            development. Email is the quickest way to reach me.
          </p>
        </div>
        <ul className="contact-channels" aria-label="Contact methods">
          {channels.map((channel) => (
            <li key={channel.title}>
              <a href={channel.href}>
                <span>{channel.title}</span>
                <strong>{channel.value}</strong>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
