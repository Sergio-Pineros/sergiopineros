import Image from "next/image";

export type PhoneScreen = "home" | "results" | "ask" | "vet";

const labels = {
  home: "Charlie’s home screen with a new bloodwork report",
  results: "Results comparing Charlie’s two CRP readings",
  ask: "Ask Omi explaining the change in Charlie’s CRP",
  vet: "Charlie’s saved veterinary summary",
};

const tabs = { home: "Charlie", results: "Results", ask: "Ask Omi", vet: "Care" };

export default function StudyPhone({ screen }: { screen: PhoneScreen }) {
  return (
    <div className="study-phone" role="img" aria-label={labels[screen]}>
      <div className="phone-display" aria-hidden="true">
        {screen === "home" ? (
          <Image className="phone-photo" src="/omi/case-charlie.webp" width={390} height={374} alt="" sizes="(max-width: 420px) 216px, 285px" priority />
        ) : (
          <div className="phone-status"><span>9:41</span><span className="phone-battery" /></div>
        )}
        <div className="phone-camera" />
        <div className="phone-content">
          <div className="phone-meta"><span>omi<span>Health</span></span><span>{screen === "home" ? "December 2026" : tabs[screen]}</span></div>
          {screen === "home" && <>
            <div className="phone-title">Charlie’s results are in</div>
            <p>See this year’s bloodwork and how it compares with his last test.</p>
            <div className="phone-action">Compare blood tests</div>
            <div className="phone-note"><span>Today’s walk</span><strong>20 minutes</strong></div>
          </>}
          {screen === "results" && <>
            <div className="phone-title">Charlie’s CRP</div>
            <p>A comparison of his last two tests.</p>
            <div className="phone-card">
              <div className="phone-reading">4.1 <small>mg/L</small></div>
              <div className="phone-chart">
                <div><span>6.2</span><i /><span>Dec 2025</span></div>
                <div><span>4.1</span><i /><span>Dec 2026</span></div>
              </div>
            </div>
            <div className="phone-note"><strong>What is CRP?</strong><span>A marker reported under inflammation.</span></div>
          </>}
          {screen === "ask" && <>
            <div className="phone-title">How did his results change?</div>
            <p>Based on Charlie’s 2025 and 2026 reports.</p>
            <div className="phone-card"><div className="phone-reading">2.1 <small>mg/L lower</small></div><p>Charlie’s CRP went from 6.2 to 4.1 mg/L. These readings alone can’t explain why it changed.</p></div>
            <div className="phone-note"><strong>Prepare a question</strong><span>Ask his vet how this reading fits with the rest of the report.</span></div>
          </>}
          {screen === "vet" && <>
            <div className="phone-title">For Charlie’s vet</div>
            <p>Bring this question to your next visit.</p>
            <div className="phone-quote">“How does the drop in Charlie’s CRP fit with his other results?”</div>
            <dl className="phone-card phone-labs">
              <div><dt>Dec 2025</dt><dd>6.2 mg/L</dd></div>
              <div><dt>Dec 2026</dt><dd>4.1 mg/L</dd></div>
            </dl>
            <div className="phone-note"><strong>Saved for your visit</strong></div>
          </>}
        </div>
        <div className="phone-tabs">{["Charlie", "Results", "Care", "Ask Omi"].map(tab => <span key={tab} data-active={tab === tabs[screen]}>{tab}</span>)}</div>
        <div className="phone-home-indicator" />
      </div>
    </div>
  );
}
