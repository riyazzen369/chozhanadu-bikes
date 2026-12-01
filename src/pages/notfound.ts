import "../styles/base.css";
import { mountLayout } from "../lib/layout";
document.getElementById("main")!.innerHTML = `<section class="wrap page-hero"><span class="eyebrow">404</span><h1>Wrong turn.</h1><p>This page doesn't exist. Head back to the showroom.</p><p><a class="btn btn-primary" href="./">Home</a> <a class="btn btn-ghost" href="buy.html">Browse bikes</a></p></section>`;
mountLayout();
