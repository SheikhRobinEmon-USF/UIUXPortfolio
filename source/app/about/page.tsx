import type { Metadata } from "next";
import { route } from "../../lib/projects";
import Cursor from "../../components/home/Cursor";

export const metadata: Metadata = {
  title: "About · Sheikh Robin Emon",
  description: "Sheikh Robin Emon is a product manager and designer studying AI and Business Analytics at the University of South Florida.",
};

const skills = ["Product discovery", "UX research", "Usability testing", "Interaction design", "Prototyping", "Figma", "React and TypeScript", "Accessibility (WCAG)"];

const experience = [
  { role: "Graduate Teaching Assistant", org: "University of South Florida", when: "2026 to present" },
  { role: "Product Management Intern", org: "Arena by PTC", when: "Summer 2026" },
  { role: "Product Manager", org: "Riseup Labs, Dhaka", when: "2022 to 2025" },
  { role: "Senior Product Executive", org: "AdPlay Technology and VU Mobile, Dhaka", when: "2020 to 2022" },
];

const education = [
  { role: "MS, Artificial Intelligence and Business Analytics", org: "University of South Florida", when: "Expected 2027" },
  { role: "Bachelor's, Management Information Systems and Finance", org: "Independent University, Bangladesh", when: "2021" },
];

function List({ title, items }: { title: string; items: { role: string; org: string; when: string }[] }) {
  return (
    <section className="profile-cv-group">
      <h2>{title}</h2>
      <ul>
        {items.map((i) => (
          <li key={i.role + i.org}>
            <div>
              <strong>{i.role}</strong>
              <span>{i.org}</span>
            </div>
            <time>{i.when}</time>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function About() {
  return (
    <main id="main" className="profile-page">
      <Cursor />
      <header className="profile-nav">
        <a href={route("/")}>← Selected work</a>
        <a href={route("/contact/")}>Contact</a>
      </header>
      <section className="profile-layout">
        <div>
          <p className="eyebrow">About</p>
          <h1>
            Sheikh Robin <em>Emon.</em>
          </h1>
          <p>
            I&rsquo;m a product manager and designer in Tampa, Florida, studying for an MS in Artificial Intelligence and Business Analytics at the University of South Florida.
          </p>
          <p>
            Before graduate school I was a product manager at Riseup Labs in Dhaka, where I worked on Teachers Portal, a social platform for teachers in Bangladesh, and on usability testing for UNICEF&rsquo;s Meena Game. The projects on this site are self-initiated concepts. Each one is a working web and iOS prototype built around a specific design question.
          </p>
          <ul className="profile-skills">
            {skills.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <a className="text-link" href={route("/")}>
            See the projects
          </a>
        </div>
        <div className="profile-cv">
          <List title="Experience" items={experience} />
          <List title="Education" items={education} />
        </div>
      </section>
    </main>
  );
}
