/** False for links to something that is switched off in the admin panel. */
export const openWith = ({ games, faq }: { games: boolean; faq: boolean }) => (href: string) => (href.startsWith("/play") ? games : href.endsWith("#questions") ? faq : true);
