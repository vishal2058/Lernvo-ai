import { getContent } from "@/lib/content";
import ConnectForm from "./ConnectForm";

/** The enquiry form, filled with the workshops and contact details from the admin panel. */
export default async function Connect() {
  const { SITE, WORKSHOPS } = await getContent();
  const { email, emailPune, phone, whatsapp } = SITE.contact;
  return <ConnectForm topics={WORKSHOPS.map((w) => w.name)} email={email} emailPune={emailPune} phone={phone} whatsapp={whatsapp} words={SITE.connect} />;
}
