import { sanitize } from "@reactive-resume/utils";

import { resume } from "./data/resume";

const { basics, sections } = resume;

const visible = <T extends { visible: boolean }>(items: T[]) =>
  items.filter((item) => item.visible);

const Html = ({ content }: { content: string }) => (
  <div dangerouslySetInnerHTML={{ __html: sanitize(content) }} className="prose" />
);

const Contacts = () => (
  <ul className="contacts">
    {basics.email && (
      <li>
        <a href={`mailto:${basics.email}`}>{basics.email}</a>
      </li>
    )}
    {basics.customFields.map((field) => (
      <li key={field.id}>
        <a href={field.value}>{field.name}</a>
      </li>
    ))}
  </ul>
);

/** The skill groups, drawn as units in a server rack: applications on top, network at the base. */
const Rack = () => (
  <section className="rack" aria-label={sections.skills.name}>
    <ul>
      {visible(sections.skills.items).map((skill) => (
        <li key={skill.id}>
          <h2>{skill.name}</h2>
          <p>{skill.keywords.join(", ")}</p>
        </li>
      ))}
    </ul>
  </section>
);

export const Profile = () => (
  <>
    <header className="hero">
      <div className="inner">
        <div className="intro">
          <h1>{basics.name}</h1>
          <p className="headline">{basics.headline}</p>
          <Html content={sections.summary.content} />
          <div className="actions">
            <a href="./cv/" className="button">
              Open CV
            </a>
            <Contacts />
          </div>
        </div>
        <Rack />
      </div>
    </header>

    <main className="inner">
      <section>
        <h2>{sections.experience.name}</h2>
        {visible(sections.experience.items).map((job) => (
          <article key={job.id} className="entry">
            <div className="when">
              <p>{job.date}</p>
              <p>{job.location}</p>
            </div>
            <div>
              <h3>{job.company}</h3>
              <p className="role">{job.position}</p>
              <Html content={job.summary} />
            </div>
          </article>
        ))}
      </section>

      <section>
        <h2>{sections.education.name}</h2>
        {visible(sections.education.items).map((course) => (
          <article key={course.id} className="entry">
            <div className="when">
              <p>{course.date}</p>
              <p>{course.studyType}</p>
            </div>
            <div>
              <h3>{course.area}</h3>
              <p className="role">{course.institution}</p>
              <Html content={course.summary} />
            </div>
          </article>
        ))}
        {visible(sections.certifications.items).map((certification) => (
          <article key={certification.id} className="entry">
            <p className="when">{certification.date}</p>
            <h3>{certification.name} certification</h3>
          </article>
        ))}
      </section>
    </main>

    <footer>
      <div className="inner">
        <section>
          <h2>{sections.languages.name}</h2>
          <ul>
            {visible(sections.languages.items).map((language) => (
              <li key={language.id}>
                {language.name}: {language.description}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>{sections.interests.name}</h2>
          <ul>
            {visible(sections.interests.items).map((interest) => (
              <li key={interest.id}>{interest.name}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Contact</h2>
          <Contacts />
        </section>
      </div>
    </footer>
  </>
);
