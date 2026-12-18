(() => {
  const demo = document.getElementById("time-teaser-demo");
  const replay = document.getElementById("time-teaser-replay");
  if (!demo || !replay) return;
  replay.addEventListener("click", () => {
    demo.classList.remove("is-playing");
    void demo.offsetWidth;
    demo.classList.add("is-playing");
  });
})();
