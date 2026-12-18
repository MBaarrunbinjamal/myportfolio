import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import SkillNetScene from "./SkillNetScene";
import { categories, skills, links, statusLabels } from "../data/skills";
import "./Skills.css";

const data = { categories, skills, links };

export default function Skills() {
  const stateRef = useRef({ selected: null });
  const [selected, setSelected] = useState(null);
  const [failed, setFailed] = useState(false);

  const skillById = useMemo(() => Object.fromEntries(skills.map((s) => [s.id, s])), []);
  const catById = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), []);

  useEffect(() => {
    stateRef.current.selected = selected;
  }, [selected]);

  const handlePick = useCallback((node) => {
    setSelected(node ? { type: node.kind === "hub" ? "cat" : "skill", id: node.id } : null);
  }, []);

  const handleFail = useCallback(() => setFailed(true), []);

  const related = (id) =>
    links
      .filter(([a, b]) => a === id || b === id)
      .map(([a, b]) => skillById[a === id ? b : a])
      .filter(Boolean);

  const activeCat = selected
    ? selected.type === "cat"
      ? catById[selected.id]
      : catById[skillById[selected.id].cat]
    : null;
  const activeSkill = selected && selected.type === "skill" ? skillById[selected.id] : null;

  return (
    <section id="skills" className="skillnet">
      <div className="skillnet-copy">
        <p className="skillnet-label">Skill Network</p>
        <h2 className="skillnet-title">Technologies, wired together</h2>
        <p className="skillnet-intro">
          Every node is something I have used in a project or am actively exploring. Drag the
          network to look around, or pick a cluster to focus it.
        </p>

        <div className="skillnet-tabs" role="group" aria-label="Skill categories">
          <button
            type="button"
            className={!selected ? "is-active" : ""}
            onClick={() => setSelected(null)}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={activeCat && activeCat.id === cat.id ? "is-active" : ""}
              onClick={() => setSelected({ type: "cat", id: cat.id })}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="skillnet-panel" aria-live="polite" key={selected ? `${selected.type}-${selected.id}` : "all"}>
          {!selected && (
            <p className="skillnet-note">
              {skills.length} skills in {categories.length} clusters. The glowing clouds are
              nanobots orbiting each skill. The brighter the cloud, the more it is in focus.
            </p>
          )}

          {selected && selected.type === "cat" && (
            <>
              <h3>{activeCat.label}</h3>
              <p className="skillnet-note">{activeCat.blurb}</p>
              <ul className="skillnet-chips">
                {skills
                  .filter((s) => s.cat === activeCat.id)
                  .map((s) => (
                    <li key={s.id}>
                      <button type="button" onClick={() => setSelected({ type: "skill", id: s.id })}>
                        {s.name}
                      </button>
                    </li>
                  ))}
              </ul>
            </>
          )}

          {activeSkill && (
            <>
              <p className="skillnet-status" data-status={activeSkill.status}>
                {statusLabels[activeSkill.status]}
              </p>
              <h3>{activeSkill.name}</h3>
              <p className="skillnet-note">{activeSkill.note}</p>
              {activeSkill.projects.length > 0 && (
                <>
                  <p className="skillnet-sub">Used in</p>
                  <ul className="skillnet-chips skillnet-chips-static">
                    {activeSkill.projects.map((p) => (
                      <li key={p}>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {related(activeSkill.id).length > 0 && (
                <>
                  <p className="skillnet-sub">Connected to</p>
                  <ul className="skillnet-chips">
                    {related(activeSkill.id).map((s) => (
                      <li key={s.id}>
                        <button type="button" onClick={() => setSelected({ type: "skill", id: s.id })}>
                          {s.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <button type="button" className="skillnet-back" onClick={() => setSelected({ type: "cat", id: activeCat.id })}>
                Back to {activeCat.label}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="skillnet-stage">
        {!failed && (
          <SkillNetScene data={data} stateRef={stateRef} onPick={handlePick} onFail={handleFail} />
        )}
        {failed && (
          <div className="skillnet-fallback">
            {categories.map((cat) => (
              <div key={cat.id}>
                <h3>{cat.label}</h3>
                <ul className="skillnet-chips skillnet-chips-static">
                  {skills
                    .filter((s) => s.cat === cat.id)
                    .map((s) => (
                      <li key={s.id}>
                        <span>{s.name}</span>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        <span className="skillnet-corner skillnet-corner-tl" aria-hidden="true" />
        <span className="skillnet-corner skillnet-corner-br" aria-hidden="true" />
        {!failed && (
          <p className="skillnet-hint" aria-hidden="true">
            Drag to rotate · Tap a node
          </p>
        )}
      </div>

      <ul className="sr-only">
        {categories.map((cat) => (
          <li key={cat.id}>
            {cat.label}: {skills.filter((s) => s.cat === cat.id).map((s) => s.name).join(", ")}
          </li>
        ))}
      </ul>
    </section>
  );
}