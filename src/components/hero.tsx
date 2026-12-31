"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";

type Panel = {
  title: string;
  description: string;
  image: string;
  label: string;
  english: string;
  href: string;
  action: string;
};

export function Hero({ panels }: { panels: Panel[] }) {
  const [selected, choose] = useState(0);
  const current = panels[selected];
  const [heading, ...accent] = current.title.split("\n");
  const move = (delta: number) => choose(i => (i + delta + panels.length) % panels.length);

  return <section className="showcase" aria-label="力特海主要业务" aria-roledescription="轮播">
    <div className="studio" key={current.image}>
      <Image alt="" src={current.image} fill sizes="100vw" preload={selected === 0} loading={selected === 0 ? undefined : "eager"}/>
    </div>
    <div className="container showcase-inner">
      <div className="showcase-story" aria-live="polite" aria-atomic="true">
        <div key={current.label}>
          <span className="eyebrow-label" lang="en">{current.english}</span>
          <h1>{heading}{accent.length > 0 && <span>{accent.join("\n")}</span>}</h1>
          <p>{current.description}</p>
          <div className="showcase-actions">
            <Link className="button button-white" href={current.href}>{current.action}<ArrowUpRight size={19} aria-hidden/></Link>
            <Link className="button button-outline-light" href="/contact">技术咨询<ArrowRight size={19} aria-hidden/></Link>
          </div>
        </div>
      </div>
      <div className="showcase-controls">
        <div className="scene-picks" role="group" aria-label="选择业务主题">
          {panels.map(({ label }, i) => <button type="button" key={label} aria-pressed={selected === i} onClick={() => choose(i)}>{label}</button>)}
        </div>
        <a className="explore" href="#industries" aria-label="向下浏览行业应用"><ChevronDown size={23}/></a>
        <div className="scene-arrows">
          <button type="button" aria-label="上一张" onClick={() => move(-1)}><ArrowLeft size={21}/></button>
          <button type="button" aria-label="下一张" onClick={() => move(1)}><ArrowRight size={21}/></button>
        </div>
      </div>
    </div>
  </section>;
}
