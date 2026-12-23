import control from "../../../content/control.json";

/** False for links to something that is switched off in the admin panel. */
export function isOpen(href: string) {
  if (href.startsWith("/play")) return control.pages.games;
  if (href.endsWith("#questions")) return control.front.faq;
  return true;
}
