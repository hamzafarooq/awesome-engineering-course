---
title: "3.2 How loops go wrong"
---

# 3.2 How loops go wrong

<div class="outcome">
<span class="outcome-label">You'll be able to</span>
<p>Name the three ways a loop fails once its tools can move money.</p>
<span class="outcome-meta">1 min clip · 2 min sort · 3 questions</span>
</div>

<div class="clip" data-period="8" role="img" aria-label="The model decides alone when to stop. Three failures flash: stopped too early, didn't stop, claimed what didn't happen.">
<svg viewBox="0 0 720 240" xmlns="http://www.w3.org/2000/svg">
  <text x="24" y="28" class="mono">who decides the loop is done?</text>
  <g class="pop" data-at="0.2"><rect x="60" y="80" width="110" height="80" rx="14" class="model"/><text x="115" y="125" class="mono-dark" text-anchor="middle" style="fill:#fff">model</text></g>
  <path d="M170 120 L240 120" stroke="#111414" stroke-width="1.3" class="draw" data-at="0.6"/>
  <g class="pop" data-at="0.9"><path d="M290 80 L340 120 L290 160 L240 120 Z" fill="#fff" stroke="#111414" stroke-width="1.4"/><text x="290" y="125" class="mono-dark" text-anchor="middle">stop?</text></g>
  <text x="290" y="186" class="mono" text-anchor="middle" data-at="1.3">the model alone</text>
  <g class="pop" data-at="2.2"><rect x="400" y="54" width="290" height="40" rx="10" fill="#FFE9E3"/><text x="416" y="79" class="mono-dark">1 · stopped too early</text></g>
  <g class="pop" data-at="3.2"><rect x="400" y="102" width="290" height="40" rx="10" fill="#FFE9E3"/><text x="416" y="127" class="mono-dark">2 · didn't stop</text></g>
  <g class="pop" data-at="4.2"><rect x="400" y="150" width="290" height="40" rx="10" fill="#FFE9E3"/><text x="416" y="175" class="mono-dark">3 · claimed what didn't happen</text></g>
  <path d="M340 120 L400 74 M340 120 L400 122 M340 120 L400 170" stroke="#FF6A4D" stroke-width="1.2" class="draw" data-at="5.0"/>
  <text x="696" y="222" class="mono-dark" text-anchor="end" data-at="5.8">write tools make all three worse</text>
</svg>
</div>

Sort each case into its failure:

<div class="w" data-w="sort-2-2"></div>

| | Read tool | Write tool |
|---|---|---|
| Safe to run twice? | Yes | Only with a key |
| Undo a mistake? | Ask again | The money is gone |
| Proof it happened | The answer | A **receipt** |

<div class="recap">
<span class="recap-label">Recap</span>
<ul>
<li>Three failures: <b>stopped too early</b>, <b>didn't stop</b>, <b>claimed what didn't happen</b>.</li>
<li>In the Chapter 2 loop, the <b>model</b> decides the work is done.</li>
<li>Rule for this chapter: <b>the prompt asks; the code checks.</b></li>
</ul>
</div>

<div class="quiz" data-quiz="2-2"></div>

[Next: 3.3 Step 1: receipts →](3-3-a-write-tool-with-receipts.md){ .next-locked-target .md-button }
