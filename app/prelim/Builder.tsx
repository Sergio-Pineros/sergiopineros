"use client";

import { useState } from "react";

export default function Builder() {
  const [jointRule, setJointRule] = useState(true);
  const [occupation, setOccupation] = useState(false);

  return (
    <div className="pr-frame pr-builder">
      <div className="pr-chrome">
        <span className="pr-chrome-mark" aria-hidden="true" />
        <strong>First Harbor</strong>
        <span>Checking application</span>
        <em>Builder</em>
      </div>
      <div className="pr-builder-grid">
        <div className="pr-builder-tools">
          <p className="pr-tool-kicker">Condition</p>
          <button
            type="button"
            className="pr-rule"
            role="switch"
            aria-checked={jointRule}
            onClick={() => setJointRule((value) => !value)}
          >
            <span className={`pr-switch${jointRule ? " on" : ""}`} aria-hidden="true" />
            <span>If applicant is under 18, require joint owner</span>
          </button>
          <p className="pr-tool-kicker">Field</p>
          <button type="button" className="pr-add" onClick={() => setOccupation((value) => !value)}>
            {occupation ? "Remove occupation" : "Add occupation"}
          </button>
          <ul className="pr-schema">
            <li>Full name</li>
            <li>Date of birth</li>
            <li>Email</li>
            {jointRule ? <li className="live">Joint owner</li> : null}
            {occupation ? <li className="live">Occupation</li> : null}
          </ul>
        </div>
        <div className="pr-builder-preview">
          <p className="pr-preview-kicker">Applicant preview</p>
          <div className="pr-preview-card">
            <div className="pr-preview-progress" aria-hidden="true">
              <i className="on" />
              <i />
              <i />
              <i />
            </div>
            <h4>Open a checking account</h4>
            <label>
              Full name
              <span>Jamie Morgan</span>
            </label>
            <label>
              Date of birth
              <span>17 Mar 2009</span>
            </label>
            <label>
              Email
              <span>jamie@example.com</span>
            </label>
            {jointRule ? (
              <label className="required">
                Joint owner
                <span>Required</span>
              </label>
            ) : null}
            {occupation ? (
              <label>
                Occupation
                <span>Student</span>
              </label>
            ) : null}
            <div className="pr-preview-btn">Continue</div>
          </div>
        </div>
      </div>
    </div>
  );
}
