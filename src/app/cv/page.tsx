import type { Metadata } from "next";
import { Fragment } from "react";
import StackFilter from "@/components/cv/StackFilter";
import StackSprite from "@/components/cv/StackSprite";
import {
  CV_EDUCATION,
  CV_EXPERIENCE,
  CV_IN_PROGRESS,
  CV_PDF_HREF,
  CV_SUMMARY,
} from "@/content/cv";
import "./cv.css";

export const metadata: Metadata = {
  title: "CV | Nik Malhotra",
};

const stackInitScript = `(function(){try{var root=document.getElementById("stack");if(!root)return;var filter=root.querySelector(".stack-filter");var track=root.querySelector(".stack-track");if(!filter||!track)return;var touched=false;var pointerDown=false;function scrollBtn(el,btn){if(!el||!btn||!btn.offsetWidth)return;var pad=20;var max=Math.max(0,el.scrollWidth-el.clientWidth);var left=Math.max(0,btn.offsetLeft-pad);var right=btn.offsetLeft+btn.offsetWidth+pad;if(left<el.scrollLeft){el.scrollLeft=left}else if(right>el.scrollLeft+el.clientWidth){el.scrollLeft=Math.min(max,right-el.clientWidth)}}function alignInitial(){if(touched||filter.hasAttribute("data-stack-ready"))return;var active=track.querySelector('.stack-btn[aria-pressed="true"]');if(!active||!active.offsetWidth)return;var pad=20;var max=Math.max(0,filter.scrollWidth-filter.clientWidth);var target=Math.max(0,Math.min(max,active.offsetLeft+active.offsetWidth+pad-filter.clientWidth));if(active.offsetLeft-pad<target)target=Math.max(0,active.offsetLeft-pad);filter.scrollLeft=target}alignInitial();if(document.fonts&&document.fonts.ready){document.fonts.ready.then(alignInitial)}function onPointerDown(){touched=true;pointerDown=true}function onPointerEnd(){pointerDown=false}function onWheel(){touched=true}function onClick(e){pointerDown=false;var r=document.getElementById("stack");if(!r)return;var f=r.querySelector(".stack-filter");var tr=r.querySelector(".stack-track");if(!f||!tr||f.hasAttribute("data-stack-ready"))return;var t=e.target;var btn=t&&t.closest?t.closest(".stack-btn"):null;if(!btn||!tr.contains(btn))return;var cat=btn.getAttribute("data-cat");if(!cat)return;touched=true;var btns=tr.querySelectorAll(".stack-btn");for(var i=0;i<btns.length;i++){btns[i].setAttribute("aria-pressed",btns[i]===btn?"true":"false")}var groups=r.querySelectorAll(".stack-group");for(var j=0;j<groups.length;j++){if(groups[j].id==="sg-"+cat){groups[j].setAttribute("data-active","")}else{groups[j].removeAttribute("data-active")}}scrollBtn(f,btn)}function onFocusIn(e){if(pointerDown)return;var r=document.getElementById("stack");if(!r)return;var f=r.querySelector(".stack-filter");var tr=r.querySelector(".stack-track");if(!f||!tr||f.hasAttribute("data-stack-ready"))return;var t=e.target;var btn=t&&t.closest?t.closest(".stack-btn"):null;if(!btn||!tr.contains(btn))return;touched=true;scrollBtn(f,btn)}filter.addEventListener("pointerdown",onPointerDown,{passive:true});window.addEventListener("pointerup",onPointerEnd,{passive:true});window.addEventListener("pointercancel",onPointerEnd,{passive:true});filter.addEventListener("wheel",onWheel,{passive:true});document.addEventListener("click",onClick,true);document.addEventListener("focusin",onFocusIn,true);filter.__stackFallbackCleanup=function(){filter.removeEventListener("pointerdown",onPointerDown);window.removeEventListener("pointerup",onPointerEnd);window.removeEventListener("pointercancel",onPointerEnd);filter.removeEventListener("wheel",onWheel);document.removeEventListener("click",onClick,true);document.removeEventListener("focusin",onFocusIn,true)}}catch(e){}})()`;

function renderTextWithNowrap(text: string) {
  const parts = text.split(/(e-commerce)/);
  if (parts.length === 1) return text;

  return parts.map((part, index) =>
    part === "e-commerce" ? (
      <span className="nw" key={index}>
        {part}
      </span>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}

export default function CVPage() {
  return (
    <>
      <section className="wrap page-top" aria-labelledby="cv-title">
        <StackSprite />
        <div className="cv-title">
          <h1 className="h1" id="cv-title">
            CV
          </h1>
          <a className="btn btn-primary" href={CV_PDF_HREF} download>
            Download PDF
          </a>
        </div>

        <div className="grid">
          <p className="summary">{CV_SUMMARY}</p>
        </div>

        <section className="cv-section rv" aria-labelledby="in-progress">
          <h2 className="h2" id="in-progress">
            In progress
          </h2>

          <ul className="in-progress-list">
            {CV_IN_PROGRESS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <section
          className="cv-section stack rv"
          id="stack"
          aria-labelledby="stack-title"
        >
          <h2 className="h2" id="stack-title">
            Stack
          </h2>
          <StackFilter />
        </section>

        <section className="cv-section rv" aria-labelledby="exp">
          <h2 className="h2" id="exp">
            Experience
          </h2>

          {CV_EXPERIENCE.map((entry) => (
            <article className="entry" key={`${entry.org}-${entry.role}`}>
              <div className="side">
                <p className="small dates">{entry.dates}</p>
                <p className="small org">{entry.org}</p>
              </div>
              <div className="body">
                <h3 className="h3">{entry.role}</h3>
                {entry.context ? (
                  <p className="ctx">{renderTextWithNowrap(entry.context)}</p>
                ) : null}
                <ul>
                  {entry.bullets.map((bullet) => (
                    <li key={bullet}>{renderTextWithNowrap(bullet)}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </section>

        <section className="cv-section rv" aria-labelledby="edu">
          <h2 className="h2" id="edu">
            Education
          </h2>

          {CV_EDUCATION.map((entry) => (
            <article className="entry" key={`${entry.org}-${entry.credential}`}>
              <div className="side">
                <p className="small dates">{entry.dates}</p>
                <p className="small org">{entry.org}</p>
              </div>
              <div className="body">
                <h3 className="h3">{entry.credential}</h3>
                <p className="note">{entry.note}</p>
              </div>
            </article>
          ))}
        </section>
      </section>
      <script dangerouslySetInnerHTML={{ __html: stackInitScript }} />
    </>
  );
}
