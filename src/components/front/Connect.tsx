import { SITE, WORKSHOPS } from "@/lib/content";
import ConnectForm from "./ConnectForm";

/** The enquiry form, filled with the workshops and contact details from the admin panel. */
export default function Connect() {
  const { email, phone, whatsapp } = SITE.contact;
  return <ConnectForm topics={WORKSHOPS.map((w) => w.name)} email={email} phone={phone} whatsapp={whatsapp} words={SITE.connect} />;
}
