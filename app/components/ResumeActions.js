"use client";

export default function ResumeActions({ file }) {
  return (
    <div className="actions">
      {file ? (
        <>
          <a className="btn" href={file} target="_blank" rel="noopener noreferrer">
            View <i>↗</i>
          </a>
          <a className="btn btn--solid" href={file} download>
            Download PDF <i>↓</i>
          </a>
        </>
      ) : (
        <button type="button" className="btn btn--solid" onClick={() => window.print()}>
          Save as PDF <i>↓</i>
        </button>
      )}
    </div>
  );
}
