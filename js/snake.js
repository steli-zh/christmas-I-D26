export function mount(stage, { onWin, onLose }) { // placeholder
  stage.innerHTML = '<button data-w>WIN</button><button data-l>LOSE</button>';
  stage.querySelector("[data-w]").onclick = onWin; stage.querySelector("[data-l]").onclick = () => onLose("lost");
  return { destroy() {}, pause() {}, resume() {} };
}
