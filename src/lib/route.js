import { useEffect, useState } from "react";

export function parseHash(hash) {
  const match = hash.match(/^#\/project\/([a-z0-9-]+)$/);
  return match ? { type: "project", slug: match[1] } : { type: "home" };
}

export function useHashRoute() {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);

  return route;
}

export function openProject(slug) {
  window.location.hash = `/project/${slug}`;
}

export function closeProject() {
  window.history.pushState(null, "", "#projects");
  window.dispatchEvent(new Event("hashchange"));
}