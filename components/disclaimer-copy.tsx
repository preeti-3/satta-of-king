import FormattedCopy from "./formatted-copy";
import styles from "./content-panel.module.css";

export default function DisclaimerCopy({ paragraphs }: { paragraphs: string[] }) {
  return <div className={styles.copy}>
    {paragraphs.map(paragraph => <p key={paragraph}><FormattedCopy text={paragraph} /></p>)}
  </div>;
}
