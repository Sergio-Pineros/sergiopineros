"use client";

import { useMemo, useState } from "react";

const ACCOUNTS = [
  { id: "card", name: "Sample Card", amount: "$2,140" },
  { id: "auto", name: "Sample Auto", amount: "$8,960" },
  { id: "loan", name: "Sample Bank loan", amount: "$4,320" },
];

export default function FlowPhone() {
  const [step, setStep] = useState(0);
  const [consent, setConsent] = useState(false);
  const [picked, setPicked] = useState<Record<string, boolean>>({ card: true, auto: true, loan: false });
  const [linked, setLinked] = useState(0);
  const count = useMemo(() => Object.values(picked).filter(Boolean).length, [picked]);
  const live =
    step === 0
      ? "Step 1 of 3. Enter your phone."
      : step === 1
        ? "Step 2 of 3. Consent."
        : linked
          ? `${linked} accounts linked.`
          : "Step 3 of 3. Choose accounts.";

  return (
    <div className="mt-phone-col">
      <p className="mt-kicker">Concept of an embedded flow. Not Method&apos;s UI.</p>
      <p className="mt-kicker">Rethemed live from your color</p>
      <div className="mt-phone" role="group" aria-label="Embedded flow concept">
        <div className="mt-phone-screen">
          <div className="mt-phone-head">
            <strong>Link accounts</strong>
            <span>Sample data</span>
          </div>
          <p className="mt-sr" aria-live="polite">
            {live}
          </p>
          {step === 0 ? (
            <div className="mt-phone-body">
              <label className="mt-field" htmlFor="mt-phone-input">
                Enter your phone
              </label>
              <input id="mt-phone-input" readOnly defaultValue="(555) 010 0199" aria-describedby="mt-phone-note" />
              <p id="mt-phone-note" className="mt-note">
                Sample data
              </p>
            </div>
          ) : null}
          {step === 1 ? (
            <div className="mt-phone-body">
              <p className="mt-phone-title">Consent</p>
              <label className="mt-check">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
                <span>I agree to link the accounts I choose.</span>
              </label>
            </div>
          ) : null}
          {step === 2 ? (
            <div className="mt-phone-body">
              <p className="mt-phone-title">Choose accounts</p>
              <p className="mt-note">Sample data</p>
              {linked ? (
                <p className="mt-success-chip">
                  {linked} accounts linked
                </p>
              ) : (
                <ul className="mt-accounts">
                  {ACCOUNTS.map((account) => (
                    <li key={account.id}>
                      <label className={picked[account.id] ? "is-on" : ""}>
                        <input
                          type="checkbox"
                          checked={Boolean(picked[account.id])}
                          onChange={(event) =>
                            setPicked((current) => ({ ...current, [account.id]: event.target.checked }))
                          }
                        />
                        <span>
                          <b>{account.name}</b>
                          <small>Sample data {account.amount}</small>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : null}
          <div className="mt-phone-nav">
            <button type="button" onClick={() => { setLinked(0); setStep((value) => Math.max(0, value - 1)); }} disabled={step === 0}>
              Back
            </button>
            {step < 2 ? (
              <button
                type="button"
                className="mt-primary"
                onClick={() => setStep((value) => value + 1)}
                disabled={step === 1 && !consent}
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                className="mt-primary"
                onClick={() => setLinked(count)}
                disabled={count === 0 || linked > 0}
              >
                {linked ? `${linked} accounts linked` : `Link ${count} ${count === 1 ? "account" : "accounts"}`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
