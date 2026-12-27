import { headingParts } from '@/lib/styled-heading';
export default function StyledHeading({ text }: { text: string }) {
 const { before, accent, breakBeforeAccent } = headingParts(text);
 return <>{before && <>{before}{breakBeforeAccent ? <br/> : ' '}</>}<em>{accent}</em></>;
}
