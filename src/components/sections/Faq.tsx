import { faq } from "@/data/faq";
import { whatsappLink } from "@/data/site";
import { cx } from "@/lib/utils";
import { Icon } from "@/components/ui/Icon";
import styles from "./Faq.module.css";

export function Faq() {
  return (
    <section className={cx("section wrap", styles.faq)} id="faq">
      <div className="reveal">
        <p className={cx("eyebrow", styles.eyebrow)}>
          A LITTLE KERALA KNOW-HOW
        </p>
        <h2>
          {/* The space keeps the words apart where the line break is hidden on phones. */}
          Before you <br />
          follow the green.
        </h2>
        <p>
          From your first arrival to the last sunset.
          <br />
          <a href={whatsappLink()} target="_blank" rel="noopener">
            Let’s talk through your plans <Icon name="arrow" />
          </a>
        </p>
      </div>
      <div className={cx(styles.list, "reveal")}>
        {faq.map((q) => (
          <details key={q.question}>
            <summary>
              {q.question}
              <span>+</span>
            </summary>
            <p>
              {q.answer}
              {q.link && (
                <>
                  {" "}
                  <a
                    href={q.link.href}
                    {...(!q.link.href.startsWith("#") && {
                      target: "_blank",
                      rel: "noopener",
                    })}
                  >
                    {q.link.label} <Icon name="arrow" />
                  </a>
                </>
              )}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
