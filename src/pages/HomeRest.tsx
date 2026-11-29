import { Proof } from '../sections/Proof';
import { Process } from '../sections/Process';
import { Work } from '../sections/Work';
import { Pricing } from '../sections/Pricing';
import { Faq } from '../sections/Faq';
import { YourWay } from '../sections/YourWay';
import { FinalCta } from '../sections/FinalCta';

/** Everything below the first two chapters: its own chunk, rendered right after the first paint. */
export default function HomeRest() {
  return (
    <>
      <Work />
      <Process />
      <Proof />
      <Pricing />
      <Faq />
      <YourWay />
      <FinalCta />
    </>
  );
}
